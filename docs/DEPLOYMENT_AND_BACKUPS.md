# 🚀 Despliegue y Mantenimiento (VPS)

Instrucciones para la gestión técnica del servidor de producción de SoulDay Kids.

## 1. Gestión de Contenedores (Docker)

El sistema se levanta mediante Docker Compose.

### Comandos de Actualización
Tras modificar el código, se debe reconstruir la imagen para aplicar cambios:

```bash
# Actualizar Panel Web y API
docker compose -f docker-compose.yml up -d --build web api

# Actualizar CMS y Mail Bridge
docker compose -f docker-compose-kids.yml up -d --build cms mail-bridge
```

## 2. Sistema de Respaldos (Backups)

Se cuenta con un script automático en `/root/soulday-daycare/scripts/backup-production.sh`.

### Ejecución Manual
```bash
bash /root/soulday-daycare/scripts/backup-production.sh
```

### Configuración Cron (Automática)
Los backups están programados para ejecutarse diariamente a las **3:00 AM**.
Ruta de almacenamiento: `/root/soulday-daycare/backups/`.
Retención: Los archivos `.tar.gz` se mantienen por 7 días.

## 3. Monitoreo de Logs
Para depurar envíos de correo o errores de API:
```bash
# Ver logs del envío de correos
docker logs soulday-mail-bridge --tail 50

# Ver logs de la API (Matrículas/Pagos)
docker logs soulday-daycare-api --tail 50
```

---
*Manual de Continuidad Operativa - SoulDay Digital*
