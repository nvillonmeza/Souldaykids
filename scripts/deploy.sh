#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# SoulDay Kids - Script de Despliegue Seguro en Producción
# Uso:
#   ./scripts/deploy.sh api         -> Compila y reinicia soulday-daycare-api
#   ./scripts/deploy.sh web         -> Compila y reinicia soulday-daycare-web (Intranet)
#   ./scripts/deploy.sh mobile      -> Compila apps/mobile (Expo Web -> educations.souldaykids.com)
#   ./scripts/deploy.sh public-web  -> Sincroniza y reconstruye soulday-kids-frontend (souldaykids.com)
#   ./scripts/deploy.sh all         -> Despliega api + web + mobile + public-web
#   ./scripts/deploy.sh pull        -> git pull origin main (seguro, respeta .env/uploads)
# ==============================================================================

REPO_DIR="/root/soulday-daycare"
OPT_DIR="/opt/soulday-kids"
TARGET="${1:-}"

if [[ -z "$TARGET" ]]; then
  echo "Uso: $0 {api|web|mobile|public-web|all|pull}"
  exit 1
fi

log() { echo -e "\n\033[1;36m[DEPLOY $(date '+%H:%M:%S')]\033[0m $1"; }
ok()  { echo -e "\033[1;32m✔ $1\033[0m"; }

do_pull() {
  log "Actualizando código desde origin/main..."
  cd "$REPO_DIR"
  git fetch origin main
  git reset --hard origin/main
  ok "Código actualizado a $(git rev-parse --short HEAD)"
}

deploy_api() {
  log "Desplegando API (soulday-daycare-api)..."
  docker cp "$REPO_DIR/apps/api/src" soulday-daycare-api:/app/apps/api/
  docker cp "$REPO_DIR/apps/api/prisma" soulday-daycare-api:/app/apps/api/
  docker exec soulday-daycare-api npm --workspace=@sistema-edu/api run build
  docker restart soulday-daycare-api
  sleep 4
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3200/tenants/public-settings || echo "000")
  ok "API desplegada (HTTP $code)"
}

deploy_web() {
  log "Desplegando Intranet / Backoffice (soulday-daycare-web)..."
  docker cp "$REPO_DIR/apps/web-panel/app" soulday-daycare-web:/app/apps/web-panel/
  docker cp "$REPO_DIR/apps/web-panel/lib" soulday-daycare-web:/app/apps/web-panel/
  docker cp "$REPO_DIR/apps/web-panel/components" soulday-daycare-web:/app/apps/web-panel/
  docker exec soulday-daycare-web npm --workspace=@sistema-edu/web-panel run build
  docker restart soulday-daycare-web
  sleep 5
  local code
  code=$(curl -s -k -o /dev/null -w "%{http_code}" https://souldaykids.com/backoffice-soulday/dashboard || echo "000")
  ok "Intranet desplegada (HTTP $code)"
}

deploy_mobile() {
  log "Desplegando App Padres/Profesoras (educations.souldaykids.com)..."
  cd "$REPO_DIR/apps/mobile"
  npx expo export --platform web --output-dir "$OPT_DIR/mobile-web/dist"
  local code
  code=$(curl -s -k -o /dev/null -w "%{http_code}" https://educations.souldaykids.com/ || echo "000")
  ok "App Padres/Profesoras desplegada (HTTP $code)"
}

deploy_public_web() {
  log "Desplegando Página Web Pública (souldaykids.com)..."
  rsync -a --delete \
    --exclude='.venv' --exclude='venv' --exclude='node_modules' --exclude='.env*' \
    "$REPO_DIR/apps/public-web/" "$OPT_DIR/frontend/"
  cd "$OPT_DIR"
  docker compose build frontend
  docker compose up -d --no-deps frontend
  sleep 3
  local code
  code=$(curl -s -k -o /dev/null -w "%{http_code}" https://souldaykids.com/ || echo "000")
  ok "Página Web Pública desplegada (HTTP $code)"
}

case "$TARGET" in
  pull)       do_pull ;;
  api)        deploy_api ;;
  web)        deploy_web ;;
  mobile)     deploy_mobile ;;
  public-web) deploy_public_web ;;
  all)
    do_pull
    deploy_api
    deploy_web
    deploy_mobile
    deploy_public_web
    ;;
  *)
    echo "Objetivo desconocido: $TARGET"
    echo "Uso: $0 {api|web|mobile|public-web|all|pull}"
    exit 1
    ;;
esac
