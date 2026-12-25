#!/bin/bash

# Configuración
BACKUP_DIR="/root/soulday-daycare/backups"
DATE=$(date +%Y-%m-%d_%H%M%S)
mkdir -p $BACKUP_DIR

echo "--- Iniciando Backup de Producción ($DATE) ---"

# 1. Backup de PostgreSQL (Matrículas y Gestión)
echo "Respaldando PostgreSQL..."
docker exec soulday-daycare-db pg_dump -U postgres postgres > $BACKUP_DIR/postgres_$DATE.sql

# 2. Backup de MongoDB (CMS y Kids Data)
echo "Respaldando MongoDB..."
docker exec soulday-kids-mongodb mongodump --archive > $BACKUP_DIR/mongo_$DATE.archive

# Comprimir y Limpiar (opcional: borrar archivos de más de 7 días)
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz -C $BACKUP_DIR postgres_$DATE.sql mongo_$DATE.archive
rm $BACKUP_DIR/*.sql $BACKUP_DIR/*.archive
find $BACKUP_DIR -type f -name "*.tar.gz" -mtime +7 -delete

echo "--- Backup Finalizado Exitosamente en $BACKUP_DIR ---"
