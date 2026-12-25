#!/bin/bash

# Directorio raíz del proyecto
PROJECT_ROOT=$(pwd)

echo "Iniciando todos los servicios en nuevas ventanas de Terminal..."

# Iniciar API
osascript -e "tell application \"Terminal\" to do script \"cd '$PROJECT_ROOT/apps/api' && npm run start:dev\""

# Iniciar Web Panel
osascript -e "tell application \"Terminal\" to do script \"cd '$PROJECT_ROOT/apps/web-panel' && npm run dev\""

# Iniciar Mobile App (Expo Go)
osascript -e "tell application \"Terminal\" to do script \"cd '$PROJECT_ROOT/apps/mobile' && npm run start\""

echo "¡Servicios iniciados! Revisa las ventanas de Terminal abiertas."
