#!/bin/bash

# SoulDay Kids - Sistema de Mantenimiento y Seguridad Proactiva
# Ubicación: /root/soulday-daycare/scripts/production-maintenance.sh

LOG_FILE="/root/soulday-daycare/logs/maintenance_$(date +%F).log"
mkdir -p /root/soulday-daycare/logs

echo "--- INICIANDO MANTENIMIENTO: $(date) ---" | tee -a "$LOG_FILE"

# 1. EJECUTAR BACKUP (Prioridad 1)
echo "[1/4] Realizando Backup de Base de Datos..." | tee -a "$LOG_FILE"
/root/soulday-daycare/scripts/backup-production.sh >> "$LOG_FILE" 2>&1

# 2. AUDITORÍA DE SEGURIDAD (npm audit)
echo "[2/4] Buscando vulnerabilidades en dependencias..." | tee -a "$LOG_FILE"
cd /root/soulday-daycare
npm audit >> "$LOG_FILE" 2>&1
# Nota: No auto-actualizamos versiones mayores para no romper producción.

# 3. ACTUALIZACIÓN DEL SISTEMA OPERATIVO (VPS)
echo "[3/4] Aplicando parches de seguridad del Sistema Operativo..." | tee -a "$LOG_FILE"
export DEBIAN_FRONTEND=noninteractive
sudo apt-get update -y >> "$LOG_FILE" 2>&1
sudo apt-get upgrade -y -o Dpkg::Options::="--force-confdef" -o Dpkg::Options::="--force-confold" >> "$LOG_FILE" 2>&1

# 4. LIMPIEZA DE DOCKER (Optimización de espacio)
echo "[4/4] Limpiando contenedores/imágenes huérfanas..." | tee -a "$LOG_FILE"
docker system prune -f >> "$LOG_FILE" 2>&1

echo "--- MANTENIMIENTO FINALIZADO EXITOSAMENTE: $(date) ---" | tee -a "$LOG_FILE"

# Notificación simple (puedes configurar un webhook aquí)
echo "SoulDay Kids Maintenance Routine: Success"
