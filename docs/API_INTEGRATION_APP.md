# 📱 Integración SoulDay Kids - Mobile App

Este documento detalla la interfaz entre la infraestructura de backend y la aplicación móvil utilizada por Padres y Profesoras.

> [!TIP]
> Si eres el desarrollador de la App, consulta la [Guía Completa de Implementación Móvil](file:///root/soulday-daycare/docs/MOBILE_APP_DEVELOPMENT_GUIDE.md) para detalles sobre el flujo de matriculación y conexión.

## 1. Autenticación y Smart Tokens

El proceso de Login devuelve un JWT enriquecido que permite a la App conocer el contexto familiar del usuario sin hacer peticiones extra.

**Endpoint:** `POST /auth/login`

### Estructura del Objeto `children`
Cuando un usuario con rol `GUARDIAN` loguea, el payload del token y la respuesta del login incluyen:

```json
{
  "user": {
    "id": "uuid",
    "role": "GUARDIAN",
    "children": [
      { "id": "uuid-estudiante-1", "name": "Juanito" },
      { "id": "uuid-estudiante-2", "name": "Valentina" }
    ]
  },
  "access_token": "ey..."
}
```

## 2. Lógica de Sincronización (Hermanos)

El sistema soporta la vinculación automática de múltiples hijos bajo una misma cuenta de correo:
1. **Detección de Email:** Si el correo del apoderado ya existe, el sistema no crea un nuevo usuario.
2. **Vinculación Atómica:** Se crea la relación `StudentGuardian` vinculando al nuevo niño con el `userId` existente.
3. **Notificación Difiere:** 
   - **Nuevo Padre:** Email de "Bienvenida" con clave temporal.
   - **Vinculación:** Email de "Nuevo Hijo Vinculado" (Solo informa el cambio).

## 3. Seguridad Local
- Los tokens deben almacenarse en un **Secure Store** (iOS/Android).
- Se recomienda usar el `id` del niño seleccionado para filtrar todas las peticiones académicas posteriores (`GET /academic/grades?studentId=...`).

### 3. Política de Credenciales y Onboarding

Para garantizar que tanto el personal (RRHH) como los padres (Matriculación) puedan entrar a la App sin fricción:

*   **Autenticación Híbrida:** La API intenta primero validar contra el ERP (Cuentas corporativas). Si falla, busca en la base de datos local de la Intranet.
*   **Credenciales por Defecto (Nuevos Usuarios):** 
    *   **Password:** `SouldayKids2026!`
    *   **Username:** Correo registrado en la ficha o en RRHH.
*   **Roles en la App:**
    *   `ADMIN` / `TEACHER`: Acceso administrativo/operativo.
    *   `GUARDIAN`: Nuevo rol para padres. La App debe filtrar la vista de estudiantes basada en este rol.

## 4. Ficha de Admisión Digital (App -> Intranet)

La App debe recolectar la información completa del estudiante después del primer login del representante.

**Endpoint:** `POST /students/:id/admission`

**Payload Extendido:**
```json
{
  "placeOfBirth": "Guayaquil",
  "courseApplied": "Junior A",
  "studentPhotoUrl": "https://...", 
  "studentSignatureUrl": "https://...",
  "fatherSignatureUrl": "https://...",
  "motherSignatureUrl": "https://...",
  "repSignatureUrl": "https://...",
  "medicalData": { ... },
  "fatherEmail": "...",
  "etc": "..."
}
```

Al recibir esta información, la Intranet:
1. Actualiza el perfil del estudiante y representantes.
2. Guarda las firmas y fotos digitales.
3. Sincroniza la ficha médica.
4. Intenta realizar la matriculación automática si el curso es reconocido.

---
*Documentación técnica de API - Ver StudentService.ts y AuthService.ts para implementación.*
