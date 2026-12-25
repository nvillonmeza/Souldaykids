# 📱 Guía de Desarrollo: Aplicación Móvil SoulDay Kids

Esta guía detalla cómo conectar la App móvil con el ecosistema **SoulDay Kids** y cómo implementar el flujo de matriculación digital desde el lado del usuario (padres).

## 1. Autenticación y Conexión

### Login Base
Todos los nuevos usuarios creados desde la Intranet (RRHH o Admisiones) tienen las siguientes credenciales por defecto:
- **Username:** Correo electrónico del representante.
- **Password:** `SouldayKids2026!`

**Endpoint:** `POST /auth/login`

**Respuesta Exitosa (JSON):**
```json
{
  "user": {
    "id": "uuid-usuario",
    "role": "GUARDIAN",
    "fullName": "Nombre del Padre",
    "children": [
      { "id": "uuid-niño-1", "name": "Juanito" },
      { "id": "uuid-niño-2", "name": "Valentina" }
    ]
  },
  "access_token": "JWT_TOKEN_HERE"
}
```

> [!IMPORTANT]
> El objeto `children` es vital. Si el usuario tiene más de un hijo, la App debe permitirle seleccionar cuál perfil desea ver. Todas las peticiones posteriores deben incluir el `Authorization: Bearer <token>`.

---

## 2. Flujo de Onboarding (Matriculación Digital)

Cuando un padre entra por primera vez, si el niño tiene su ficha incompleta, la App debe mostrar el **Formulario de Admisión Digital**.

### Paso 1: Carga de Archivos (Fotos y Firma)
Antes de enviar el formulario final, se deben subir las imágenes al servidor de archivos.
**Endpoint:** `POST /cloud-drive/upload` (Multipart/form-data)
**Campo:** `file`

Debe subir:
1. Foto del estudiante.
2. Firma del padre (Canvas -> PNG).
3. Firma de la madre (Canvas -> PNG).

El servidor devolverá una URL tipo: `/uploads/tenants/.../archivo.png`.

### Paso 2: Envío de la Ficha Completa
**Endpoint:** `POST /students/:studentId/admission`

#### Payload Completo (JSON):
```json
{
  "placeOfBirth": "Guayaquil",
  "courseApplied": "Junior A",
  "prevAdmissionRequested": false,

  // Fotos y Firmas (URLs obtenidas en el Paso 1)
  "studentPhotoUrl": "https://...",
  "studentSignatureUrl": "https://...",
  "fatherSignatureUrl": "https://...",
  "motherSignatureUrl": "https://...",

  // Datos Médicos
  "hasExternalSupport": false,
  "supportTypes": "Ninguno",
  "supportStartEnd": "",
  "isTakingPsychotropic": false,
  "psychotropicDrug": "",
  "psychotropicDose": "",
  "otherTreatments": "Ninguno",

  // Datos del Padre
  "fatherFullName": "...",
  "fatherEmail": "...",
  "fatherIdentification": "...",
  "fatherBirthDate": "1990-01-01",
  "fatherBirthPlace": "...",
  "fatherProfession": "...",
  "fatherWorkPlace": "...",
  "fatherConventionalPhone": "...",

  // Datos de la Madre
  "motherFullName": "...",
  "motherEmail": "...",
  "motherIdentification": "...",
  "motherBirthDate": "1992-05-10",
  "motherBirthPlace": "...",
  "motherProfession": "...",
  "motherWorkPlace": "...",
  "motherConventionalPhone": "...",

  // Responsabilidad
  "financialResponsible": "DAD" // 'MOM' | 'DAD' | 'OTHER'
}
```

---

## 3. Registro Automático del Estudiante

Una vez enviado el formulario anterior:
1. La Intranet actualizará todos los registros.
2. Si `courseApplied` coincide con un aula real (ej: "Maternal 1"), el sistema creará automáticamente el registro de **Enrollment** (Matrícula).
3. El estado del alumno pasará a **ENROLLED**.

A partir de este momento, la App puede habilitar las funciones de:
- **Agenda Diaria** (`GET /daily-logs?studentId=...`)
- **Asistencia** (`GET /attendance?studentId=...`)
- **Reportes Académicos**

---

## 4. Mejores Prácticas para la App
*   **Validación Local:** No permitir enviar la ficha si faltan las firmas o la foto del niño.
*   **Offline Support:** Usar SQLite o Realm para guardar el progreso de la ficha si la conexión es inestable.
*   **Firma Digital:** Usar una librería de Canvas que genere una imagen con fondo transparente para que se vea bien en el PDF oficial de la intranet.
