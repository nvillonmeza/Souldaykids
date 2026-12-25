# SoulDay Kids - Mobile Web PWA (`educations.souldaykids.com`)

Documentación maestra integral de la aplicación PWA (Progressive Web App) y subservicio móvil en producción para el centro infantil **SoulDay Kids**.

---

## 📚 Índice de Documentación Especializada

Para una comprensión exhaustiva de cada área, consulta los siguientes manuales dedicados en este directorio:

| Guía Especializada | Contenido |
| :--- | :--- |
| 🔌 **[Referencia Completa de APIs](file:///root/soulday-daycare/docs/mobile-pwa/API_REFERENCE.md)** | Catálogo detallado de endpoints, contratos de datos, cabeceras, cargas útiles y respuestas. |
| 🗄️ **[Bases de Datos y Modelos](file:///root/soulday-daycare/docs/mobile-pwa/DATABASE_MODELS.md)** | Modelos de Prisma (PostgreSQL `koreeduec`), colecciones de MongoDB (Payload CMS) y multi-tenancy. |
| 🔐 **[Estado, Auth y PWA Runtime](file:///root/soulday-daycare/docs/mobile-pwa/STATE_AUTH_MULTI_TENANCY.md)** | Ciclo de vida de `AuthContext`, polyfill de `SecureStore` $\rightarrow$ `localStorage`, Service Worker y sistema `UpdatePrompt`. |

---

## 🌟 1. Visión General del Subservicio

La aplicación servida en **`https://educations.souldaykids.com`** es el portal de autoservicio móvil y PWA para padres, docentes y personal del centro infantil **SoulDay Kids**. 

Permite:
- **Bitácora diaria (*daily logs*):** Registro de comidas, siestas, cambios de pañal, estado de ánimo y salud.
- **Galería de momentos (*timeline*):** Registro fotográfico de actividades pedagógicas en tiempo real.
- **Seguridad infantil:** Control de personas autorizadas a retirar al niño (`authorized_pickups`) y ficha médica de emergencia (`medical_records`).
- **Estado de cuenta (*finances*):** Visualización de facturas mensuales y reporte de transferencias o pagos.
- **Calificaciones y progreso (*grades*):** Evaluación cualitativa y reportes de progreso motriz e intelectual.
- **Mensajería y avisos institucionales:** Comunicación directa entre padres y el personal.
- **Instalación como PWA:** Instalable en Android, iOS y Desktop como aplicación nativa gracias al Service Worker y manifest standalone.
- **Actualización In-App Transparente:** Banner flotante no disruptivo (`UpdatePrompt`) que permite a los usuarios aplicar actualizaciones en un toque sin cerrar sesión ni desinstalar.

---

## 🗺️ 2. Arquitectura Global y Ubicaciones en el Servidor

```mermaid
graph TD
    User([Cliente / Navegador / PWA]) -->|HTTPS 443 educations.souldaykids.com| NginxHost[Nginx Ingress Proxy\nsoulday-daycare-nginx]
    
    subgraph "Docker & Servidor Host (194.163.188.21)"
        NginxHost -->|/ | ContainerPWA["soulday-kids-mobile-web:8083\n(Nginx Alpine - PWA Estática)"]
        NginxHost -->|/auth/ & /api-backoffice/| ContainerAPI["soulday-daycare-api:3200\n(NestJS Backend)"]
        NginxHost -->|/uploads/| ContainerAPI
        NginxHost -->|/api/| ContainerCMS["soulday-kids-cms:3000\n(Payload CMS)"]
        NginxHost -->|/api/mail-manager/| ContainerMail["soulday-mail-bridge:4000\n(Mail Bridge)"]
        
        ContainerPWA -.->|Monta estáticos| OptDist["/opt/soulday-kids/mobile-web/dist"]
        ContainerAPI -.->|Guarda fotos| UploadsDisk["/root/soulday-daycare/apps/api/uploads"]
        ContainerAPI -->|Conexión SQL| PostgresDB["soulday-daycare-db:5432\n(PostgreSQL - koreeduec)"]
        ContainerCMS -->|Conexión NoSQL| MongoDB["soulday-kids-mongodb:27017\n(MongoDB - soulday-kids)"]
    end
    
    subgraph "Código Fuente y Build"
        SrcDir["/root/soulday-daycare/apps/mobile"] -->|npx expo export --platform web| LocalDist["apps/mobile/dist"]
        LocalDist -->|python3 patch_pwa.py| LocalDistPatched["apps/mobile/dist (Parcheado)"]
        LocalDistPatched -->|cp -r| OptDist
    end
```

### Rutas Clave en el Servidor

| Componente | Ruta en el Servidor | Descripción |
| :--- | :--- | :--- |
| **Código Fuente PWA** | [`/root/soulday-daycare/apps/mobile`](file:///root/soulday-daycare/apps/mobile) | Monorepo de Expo / React Native Web |
| **Script de Parche PWA** | [`/root/soulday-daycare/patch_pwa.py`](file:///root/soulday-daycare/patch_pwa.py) | Inyección de polyfills web y generación de PWA |
| **Script Generador de Iconos** | [`/root/soulday-daycare/scratch/generate_pwa_icons.js`](file:///root/soulday-daycare/scratch/generate_pwa_icons.js) | Generación de suite de iconos 32-bit RGBA con safe zone |
| **Componente de Actualización** | [`/root/soulday-daycare/apps/mobile/components/UpdatePrompt.tsx`](file:///root/soulday-daycare/apps/mobile/components/UpdatePrompt.tsx) | Banner flotante PWA para actualizar en caliente |
| **Directorio Producción** | [`/opt/soulday-kids/mobile-web`](file:///opt/soulday-kids/mobile-web) | Directorio servido por el contenedor Docker |
| **Archivos Estáticos en Vivo** | [`/opt/soulday-kids/mobile-web/dist`](file:///opt/soulday-kids/mobile-web/dist) | HTML, bundles JS, manifest e iconos |
| **Config Nginx Mobile** | [`/opt/soulday-kids/mobile-web/nginx.conf`](file:///opt/soulday-kids/mobile-web/nginx.conf) | Nginx interno del contenedor 8083 |
| **Proxy Nginx Ingress** | [`/root/soulday-daycare/nginx/nginx.conf`](file:///root/soulday-daycare/nginx/nginx.conf) | Configuración de SSL y reglas proxy_pass |
| **Backend Core (NestJS)** | [`/root/soulday-daycare/apps/api`](file:///root/soulday-daycare/apps/api) | API REST y lógica de negocio en puerto 3200 |
| **Directorio de Subidas** | [`/root/soulday-daycare/apps/api/uploads`](file:///root/soulday-daycare/apps/api/uploads) | Fotos de bitácoras, comprobantes y avatares |

---

## 🎨 3. Sistema de Identidad Gráfica y Branding

### 3.1 Suite de Iconos PWA y App Launcher
Los iconos de la app fueron generados a partir de la mascota oficial ([`mascot.png`](file:///opt/soulday-kids/frontend/public/mascot.png)) en formato **Truecolor RGBA 32-bit (`palette: false`)**, con fondo blanco sólido y zona de seguridad (*safe zone*) del 75%:

- `icon-maskable.png` (512x512) y `icon-maskable-192.png` (192x192): Con 25% de margen protector para que las máscaras circulares/cuadradas de Android no recorten la mascota.
- `icon.png` (1024x1024), `icon-512.png` y `icon-192.png`: Iconos para la pantalla de carga (*splash screen*) y diálogo de instalación.
- `apple-touch-icon.png` (180x180): Con fondo blanco sólido para evitar el fondo negro por defecto de iOS Safari.
- `favicon.png` / `favicon.ico` (48x48): Para la pestaña de navegadores de escritorio y móviles.

### 3.2 Cabecera de la Pantalla de Login ([`login.tsx`](file:///root/soulday-daycare/apps/mobile/app/login.tsx))
- **Logo oficial sin fondo:** Utiliza el logo vectorial transparente de 2466 × 770 px. Se eliminaron por completo las antiguas barras blancas opacas.
- **Tamaño ampliado:** Ajustado horizontalmente (`width: 310`, `height: 97`) para máxima legibilidad sobre el degradado rosa.
- **Texto redundante removido:** Se eliminó la etiqueta `"Escuela Infantil Premium"` para una estética limpia y moderna.

---

## 🔔 4. Sistema de Actualización Silenciosa (`UpdatePrompt`)

Para evitar que los usuarios tengan que desinstalar y reinstalar la app al publicar mejoras:

1. **Detección inmediata:** Al abrir la aplicación o al regresar al foco de la ventana, el Service Worker comprueba `sw.js`.
2. **Aviso no disruptivo:** Si hay una nueva versión esperando en segundo plano, se despliega el componente [`UpdatePrompt.tsx`](file:///root/soulday-daycare/apps/mobile/components/UpdatePrompt.tsx).
3. **Actualización en un toque:** Al pulsar **"Actualizar Ahora"**:
   - Envía el mensaje `{ type: 'SKIP_WAITING' }` al Service Worker.
   - El nuevo Service Worker purga el caché anterior (`soulday-kids-cache-v4`).
   - Se recarga la aplicación en un segundo con todos los cambios activos y **manteniendo la sesión de usuario intacta**.

---

## ⚙️ 5. Pipeline de Compilación y Despliegue en Producción

Para compilar y publicar cualquier cambio futuro en la PWA, se ejecuta el siguiente flujo:

```bash
# 1. Compilar el bundle web estático con Expo
cd /root/soulday-daycare/apps/mobile && npx expo export --platform web

# 2. Aplicar parches PWA (URLs relativas, localStorage polyfill, sw.js, manifest.json e inyección de iconos)
cd /root/soulday-daycare && python3 patch_pwa.py

# 3. Desplegar en el directorio servido por Nginx y reiniciar el contenedor
rm -rf /opt/soulday-kids/mobile-web/dist && \
cp -r /root/soulday-daycare/apps/mobile/dist /opt/soulday-kids/mobile-web/dist && \
chmod -R 755 /opt/soulday-kids/mobile-web/dist && \
docker restart soulday-kids-mobile-web
```

---

## 🔍 6. Comandos de Verificación Inmediata

```bash
# Probar que el dominio responde con código HTTP 200
curl -s -I https://educations.souldaykids.com

# Validar que el manifest PWA se entrega correctamente
curl -s https://educations.souldaykids.com/manifest.json | head -n 25

# Validar la versión activa del Service Worker
curl -s https://educations.souldaykids.com/sw.js | head -n 5

# Probar el logo limpio en producción
curl -s -o /dev/null -w "Logo HTTP: %{http_code}\n" https://educations.souldaykids.com/assets/assets/images/logo.c6d6c07065ebc371e9502f5fe43884d2.png

# Monitorear logs en vivo del contenedor PWA
docker logs soulday-kids-mobile-web --tail 50 -f
```
