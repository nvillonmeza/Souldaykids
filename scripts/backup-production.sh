#!/bin/bash
set -euo pipefail

# Configuración
BACKUP_DIR="/root/soulday-daycare/backups"
UPLOADS_DIR="/root/soulday-daycare/apps/api/uploads"
R2_REMOTE="r2:souldaykids"
DATE=$(date +%Y-%m-%d_%H%M%S)
mkdir -p "$BACKUP_DIR"

echo "--- Iniciando Backup de Producción ($DATE) ---"

# 1. Backup de PostgreSQL (Matrículas, Alumnos, Bitácoras y Gestión)
echo "Respaldando PostgreSQL..."
DB_FILE="$BACKUP_DIR/postgres_${DATE}.sql.gz"
docker exec soulday-daycare-db pg_dump -U postgres postgres | gzip -9 > "$DB_FILE"

# 2. Backup de MongoDB solo si está activo
if docker ps --format '{{.Names}}' | grep -qx 'soulday-kids-mongodb'; then
  echo "Respaldando MongoDB..."
  docker exec soulday-kids-mongodb mongodump --archive | gzip -9 > "$BACKUP_DIR/mongo_${DATE}.archive.gz"
fi

# 3. Retención local: conservar últimos 7 días
find "$BACKUP_DIR" -maxdepth 1 -type f \( -name "*.tar.gz" -o -name "*.sql.gz" -o -name "*.archive.gz" \) -mtime +7 -delete

# 4. Replicación Off-VPS a Cloudflare R2 (si rclone está configurado)
if command -v rclone >/dev/null 2>&1 && rclone listremotes | grep -q '^r2:$'; then
  echo "Subiendo respaldo de BD a Cloudflare R2 ($R2_REMOTE/backups/db/)..."
  rclone copyto "$DB_FILE" "$R2_REMOTE/backups/db/$(basename "$DB_FILE")" --s3-no-check-bucket
  rclone delete "$R2_REMOTE/backups/db/" --min-age 30d --s3-no-check-bucket || true

  if [ -d "$UPLOADS_DIR" ]; then
    echo "Sincronizando multimedia (uploads) a Cloudflare R2 ($R2_REMOTE/uploads/)..."
    rclone copy "$UPLOADS_DIR" "$R2_REMOTE/uploads/" --transfers 4 --checkers 8 --s3-no-check-bucket
  fi
  echo "Replicación a Cloudflare R2 completada."
else
  echo "AVISO: rclone o remoto 'r2:' no configurado; respaldo guardado solo en local."
fi

echo "--- Backup Finalizado Exitosamente en $BACKUP_DIR ---"
