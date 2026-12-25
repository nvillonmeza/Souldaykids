# Gestión de Estado, Autenticación y Compatibilidad Web PWA

Documentación técnica sobre el ciclo de vida de la sesión, manejo de tokens, compatibilidad del runtime en navegador web y arquitectura de multi-tenancy en la PWA (`https://educations.souldaykids.com`).

---

## 🔄 Ciclo de Vida de Autenticación (`AuthContext.tsx`)

El estado de sesión global se centraliza en [`apps/mobile/context/AuthContext.tsx`](file:///root/soulday-daycare/apps/mobile/context/AuthContext.tsx).

```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant PWA as PWA Frontend (React)
    participant Storage as SecureStore / localStorage
    participant API as NestJS Backend (:3200)

    Usuario->>PWA: Ingresa credenciales (email + contraseña)
    PWA->>API: POST /auth/login
    API-->>PWA: 200 OK { access_token, user }
    PWA->>Storage: Guardar token y datos del usuario
    PWA->>API: GET /auth/tenant (Bearer <token>)
    API-->>PWA: 200 OK { tenant: { id, name, slug: "soulday", role } }
    PWA->>Storage: Guardar tenantSlug y tenantInfo
    PWA->>Usuario: Redirecciona al Dashboard /(tabs)/
```

---

## 🧩 El Desafío de `expo-secure-store` en Web y su Solución

### El Problema
`expo-secure-store` es una librería diseñada para entornos nativos (iOS Keychain y Android Keystore). Cuando Expo compila para la plataforma Web (`expo export --platform web`), este paquete produce excepciones de tipo:
```
TypeError: Cannot read properties of undefined (reading 'getValueWithKeyAsync')
```
Esto provocaba que en navegadores web la pantalla quedara completamente en blanco.

### La Solución ([`patch_pwa.py`](file:///root/soulday-daycare/patch_pwa.py))
Durante el pipeline de build, el script inyecta un reemplazo dinámico antes de que el bundle se cargue en el navegador:

```javascript
// Polyfill inyectado directamente en el bundle JS:
if (!n.default || !n.default.getValueWithKeyAsync) {
  n = {
    default: {
      getValueWithKeyAsync: async function(k, o) { return localStorage.getItem(k); },
      setValueWithKeyAsync: async function(v, k, o) { localStorage.setItem(k, v); },
      deleteValueWithKeyAsync: async function(k, o) { localStorage.removeItem(k); },
      canUseBiometricAuthentication: function() { return false; },
      AFTER_FIRST_UNLOCK: 1,
      ALWAYS: 3,
      WHEN_UNLOCKED: 6
    }
  };
}
```

Gracias a este polyfill:
1. Las llamadas nativas de Expo en TypeScript siguen intactas sin necesidad de condicionar el código fuente con `Platform.OS === 'web'`.
2. Las claves críticas persistidas en el navegador son:
   * `token`: Token JWT de sesión.
   * `user`: Objeto con nombre, correo y avatar del usuario.
   * `tenantSlug`: Slug institucional (`soulday`).
   * `tenantInfo`: Datos cacheados para arranque instantáneo u offline.

---

## 🛡️ Interceptor de Axios y Detección de Sesión Expirada

En [`apps/mobile/lib/api.ts`](file:///root/soulday-daycare/apps/mobile/lib/api.ts):

1. **Inyección en cada Request:**
   * Agrega el header `Authorization: Bearer <token>`.
   * Agrega el header `x-tenant-domain: <tenantSlug>` (únicamente para rutas que no son login/register).
2. **Manejo de Errores 401 Unauthorized:**
   * Si el backend responde `401` por token expirado o revocado:
     1. Elimina automáticamente `token`, `user`, `tenantSlug` y `tenantInfo` de `localStorage`.
     2. Fuerza un refresco de página (`window.location.reload()`) redirigiendo limpiamente a la pantalla de login.

---

## ⚡ Estrategia de Service Worker, Caché y Sistema UpdatePrompt

El Service Worker generado por [`patch_pwa.py`](file:///root/soulday-daycare/patch_pwa.py) y consumido por [`apps/mobile/components/UpdatePrompt.tsx`](file:///root/soulday-daycare/apps/mobile/components/UpdatePrompt.tsx) implementa una estrategia híbrida con ciclo de actualización interactivo:

1. **Rutas Dinámicas y APIs (Network-Only / Bypass):**
   * Cualquier petición hacia `/api*`, `/auth*`, `/api-backoffice*` o `/uploads*` se envía directamente a la red y nunca se cachea para garantizar que los datos de los niños sean siempre en tiempo real.
2. **Recursos Estáticos (Cache-First):**
   * Archivos `.js`, `.css`, fuentes, iconos y recursos de la app se guardan en el cache activo (ej. `soulday-kids-cache-v4`).
3. **Escucha de Mensaje `SKIP_WAITING`:**
   * El Service Worker incorpora un listener de mensajes:
     ```javascript
     self.addEventListener('message', (event) => {
       if (event.data && event.data.type === 'SKIP_WAITING') {
         self.skipWaiting();
       }
     });
     ```
4. **Ciclo de Actualización In-App (`UpdatePrompt`):**
   * Al cargar la app o recuperar el foco de la ventana, la aplicación consulta `navigator.serviceWorker.register('/sw.js')` y llama a `reg.update()`.
   * Si se descarga una versión nueva, el worker entrante entra en estado `installed` y `reg.waiting`.
   * El componente [`UpdatePrompt.tsx`](file:///root/soulday-daycare/apps/mobile/components/UpdatePrompt.tsx) detecta este evento y despliega el banner flotante con el botón **"Actualizar Ahora"**.
   * Al presionar el botón:
     1. Se envía `{ type: 'SKIP_WAITING' }` al nuevo Service Worker.
     2. El nuevo Service Worker ejecuta `self.skipWaiting()` y activa `clients.claim()`, purgando las claves de caché anteriores.
     3. El evento `controllerchange` dispara `window.location.reload()`, recargando la aplicación de manera instantánea sin pérdida de sesión en `localStorage`.
