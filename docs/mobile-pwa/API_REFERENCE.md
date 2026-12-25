# Referencia Completa de APIs del Subservicio Mobile PWA

Documentación exhaustiva de todos los endpoints consumidos por la aplicación PWA (`https://educations.souldaykids.com`), sus contratos de datos, cabeceras requeridas y servicios backend que los resuelven.

---

## 🔀 Distribución de Enrutamiento en Nginx

El cliente Axios en [`apps/mobile/lib/api.ts`](file:///root/soulday-daycare/apps/mobile/lib/api.ts) utiliza rutas relativas (`/api-backoffice`, `/api`, `/auth`) que son interceptadas y distribuidas por el Nginx Ingress:

| Prefijo de Ruta | Backend Destino | Tecnología / Puerto |
| :--- | :--- | :--- |
| `/auth/*` | Backend Core | NestJS en `http://194.163.188.21:3200/auth/*` |
| `/api-backoffice/*` | Backend Core | NestJS en `http://194.163.188.21:3200/*` |
| `/uploads/*` | Almacenamiento Estático | NestJS en `http://194.163.188.21:3200/uploads/*` |
| `/api/*` | CMS Payload | Next.js / Payload en `http://194.163.188.21:3000/*` |
| `/api/mail-manager/*` | Mail Bridge | Node.js en `http://194.163.188.21:4000/*` |

---

## 🔐 Cabeceras Globales de Petición

Configuradas automáticamente por el interceptor de Axios en [`apps/mobile/lib/api.ts`](file:///root/soulday-daycare/apps/mobile/lib/api.ts):

```http
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
x-tenant-domain: soulday
```

* **`Authorization`**: Token JWT obtenido en `/auth/login`, almacenado en `SecureStore` (emulado como `localStorage.getItem('token')` en la web).
* **`x-tenant-domain`**: Slug de la institución (`soulday`). Se omite únicamente en rutas públicas (`/auth/login`, `/auth/register`, `/auth/tenant`).

---

## 1. 🔑 Autenticación y Perfil de Institución

### 1.1 Iniciar Sesión
* **Endpoint:** `POST /auth/login`
* **Backend:** NestJS (`AuthController`)
* **Acceso:** Público
* **Payload Request:**
  ```json
  {
    "email": "padre@souldaykids.com",
    "password": "Password123*"
  }
  ```
* **Response (200 OK):**
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr-uuid-1",
      "email": "padre@souldaykids.com",
      "firstName": "María",
      "lastName": "González",
      "role": "GUARDIAN",
      "avatarUrl": "/uploads/avatars/usr-1.jpg"
    }
  }
  ```

### 1.2 Obtener Contexto del Tenant y Rol
* **Endpoint:** `GET /auth/tenant`
* **Backend:** NestJS (`AuthController`)
* **Acceso:** Requiere `Bearer <token>`
* **Response (200 OK):**
  ```json
  {
    "id": "tenant-001",
    "name": "Soulday Daycare",
    "slug": "soulday",
    "institutionType": "DAYCARE",
    "educationLevel": "PRESCHOOL",
    "plan": "ENTERPRISE",
    "role": "GUARDIAN",
    "settings": {
      "logo_url": "https://souldaykids.com/logo.png",
      "themeColor": "#ec4899"
    }
  }
  ```

---

## 2. 👶 Alumnos y Ficha de Seguridad

### 2.1 Listar Alumnos Asignados
* **Endpoint:** `GET /students`
* **Backend:** NestJS (`StudentsController`)
* **Consumo en PWA:** [`(tabs)/students.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/students.tsx), [`(tabs)/daily-log.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/daily-log.tsx)
* **Comportamiento:** Si el usuario es `GUARDIAN`, retorna únicamente sus representados; si es `TEACHER` o `ADMIN`, retorna los alumnos del centro/aula.
* **Response (200 OK):**
  ```json
  [
    {
      "id": "std-uuid-101",
      "firstName": "Lucas",
      "lastName": "Martínez",
      "dateOfBirth": "2023-04-15T00:00:00.000Z",
      "gender": "MALE",
      "photoUrl": "/uploads/students/std-101.jpg",
      "status": "ACTIVE",
      "course": {
        "id": "crs-01",
        "name": "Nido Maternal 2 años"
      }
    }
  ]
  ```

### 2.2 Personas Autorizadas para Retiro
* **Endpoint:** `GET /students/:studentId/safety/pickups`
* **Backend:** NestJS (`StudentsSafetyController`)
* **Consumo en PWA:** [`(tabs)/students.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/students.tsx)
* **Response (200 OK):**
  ```json
  [
    {
      "id": "pck-1",
      "name": "Rosa Sánchez",
      "relationship": "Abuela Materna",
      "idCard": "0912345678",
      "phone": "+593987654321",
      "photoUrl": "/uploads/safety/pickups/pck-1.jpg",
      "isActive": true,
      "notes": "Autorizada a retirar lunes y miércoles"
    }
  ]
  ```

### 2.3 Ficha Médica y de Emergencia
* **Endpoint:** `GET /students/:studentId/safety/medical`
* **Backend:** NestJS (`StudentsSafetyController`)
* **Consumo en PWA:** [`(tabs)/students.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/students.tsx)
* **Response (200 OK):**
  ```json
  {
    "id": "med-1",
    "bloodType": "O+",
    "allergies": ["Penicilina", "Maní"],
    "conditions": ["Rinitis alérgica"],
    "medications": ["Antihistamínico SOS"],
    "emergencyContactName": "Carlos Martínez (Padre)",
    "emergencyContactPhone": "+593991122334",
    "pediatricianName": "Dra. Sofía Mora",
    "pediatricianPhone": "+593995566778"
  }
  ```

---

## 3. 📝 Bitácora Diaria (Daily Logs) y Multimedia

### 3.1 Listar Bitácoras (Timeline)
* **Endpoint:** `GET /daily-logs?date=YYYY-MM-DD` o `GET /daily-logs`
* **Backend:** NestJS (`DailyLogController`)
* **Consumo en PWA:** [`(tabs)/timeline.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/timeline.tsx)
* **Response (200 OK):**
  ```json
  [
    {
      "id": "log-001",
      "studentId": "std-uuid-101",
      "date": "2026-10-01T10:30:00.000Z",
      "type": "FOOD",
      "staffId": "usr-teacher-1",
      "details": {
        "title": "Almuerzo Completo",
        "description": "Comió sopa de verduras y puré sin problemas.",
        "portion": "ALL",
        "photoUrls": [
          "/uploads/tenants/tenant-001/daily-logs/almuerzo_1.jpg"
        ]
      },
      "student": {
        "firstName": "Lucas",
        "lastName": "Martínez",
        "photoUrl": "/uploads/students/std-101.jpg"
      }
    }
  ]
  ```

### 3.2 Subir Imagen o Evidencia Multimedia
* **Endpoint:** `POST /daily-logs/upload`
* **Backend:** NestJS (`DailyLogController`) con `FileInterceptor('file')`
* **Consumo en PWA:** [`(tabs)/daily-log.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/daily-log.tsx)
* **Headers:** `Content-Type: multipart/form-data`
* **Payload Request:** Form-data con campo `file` (Buffer de imagen binaria)
* **Response (201 Created):**
  ```json
  {
    "url": "/uploads/tenants/tenant-001/daily-logs/8f9b1c2d-2026.jpg",
    "filename": "8f9b1c2d-2026.jpg",
    "size": 452100,
    "mimeType": "image/jpeg"
  }
  ```

### 3.3 Registrar Nueva Entrada en la Bitácora
* **Endpoint:** `POST /daily-logs`
* **Backend:** NestJS (`DailyLogController`)
* **Roles Autorizados:** `TEACHER`, `ADMIN`, `OWNER`
* **Payload Request:**
  ```json
  {
    "studentId": "std-uuid-101",
    "date": "2026-10-01T09:00:00.000Z",
    "type": "NAP",
    "details": {
      "startTime": "09:00",
      "endTime": "10:15",
      "quality": "PEACEFUL",
      "notes": "Durmió profundamente en su cuna.",
      "photoUrls": []
    }
  }
  ```

### 3.4 Eliminar Registro de Bitácora
* **Endpoint:** `DELETE /daily-logs/:id`
* **Backend:** NestJS (`DailyLogController`)
* **Roles Autorizados:** `ADMIN`, `OWNER`

---

## 4. 💳 Finanzas y Facturación

### 4.1 Facturas del Representante Actual
* **Endpoint:** `GET /finance/invoices`
* **Backend:** NestJS (`FinanceController`)
* **Consumo en PWA:** [`(tabs)/finances.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/finances.tsx)
* **Response (200 OK):**
  ```json
  [
    {
      "id": "inv-2026-10",
      "number": "FAC-001-002-000452",
      "studentId": "std-uuid-101",
      "concept": "Pensión Octubre 2026",
      "amount": 280.00,
      "dueDate": "2026-10-05T00:00:00.000Z",
      "status": "PENDING",
      "pdfUrl": "/uploads/invoices/inv-452.pdf"
    }
  ]
  ```

### 4.2 Reportar Pago o Transferencia
* **Endpoint:** `POST /finance/payments`
* **Backend:** NestJS (`FinanceController`)
* **Consumo en PWA:** [`app/finances/pay.tsx`](file:///root/soulday-daycare/apps/mobile/app/finances/pay.tsx)
* **Payload Request:**
  ```json
  {
    "invoiceId": "inv-2026-10",
    "amount": 280.00,
    "paymentMethod": "TRANSFER",
    "referenceNumber": "TRANSF-987654",
    "proofFileUrl": "/uploads/payments/comprobante_oct.jpg"
  }
  ```

---

## 5. 📊 Calificaciones y Progreso Curricular

### 5.1 Calificaciones del Alumno
* **Endpoint:** `GET /grades/my-grades`
* **Backend:** NestJS (`GradesController`)
* **Consumo en PWA:** [`(tabs)/grades.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/grades.tsx)
* **Response (200 OK):**
  ```json
  [
    {
      "period": "Primer Quimestre",
      "subject": "Desarrollo Psicomotriz",
      "qualitativeScore": "DAR",
      "feedback": "Excelente coordinación motora gruesa y equilibrio.",
      "updatedAt": "2026-09-28T14:20:00.000Z"
    }
  ]
  ```

---

## 6. 💬 Mensajería y Avisos Institucionales

### 6.1 Anuncios Generales
* **Endpoint:** `GET /announcements`
* **Backend:** NestJS (`AnnouncementsController`)
* **Consumo en PWA:** [`(tabs)/index.tsx`](file:///root/soulday-daycare/apps/mobile/app/(tabs)/index.tsx)
* **Response (200 OK):**
  ```json
  [
    {
      "id": "ann-1",
      "title": "Festival de la Primavera 🌸",
      "content": "Estimados padres, este viernes 15 celebraremos el festival...",
      "priority": "HIGH",
      "publishedAt": "2026-09-30T08:00:00.000Z"
    }
  ]
  ```

### 6.2 Lista de Conversaciones y Mensajes de Chat
* **Endpoint:** `GET /messaging/conversations`
* **Endpoint:** `GET /messaging/conversations/:id/messages`
* **Endpoint:** `POST /messaging/messages`
* **Consumo en PWA:** [`app/messages/index.tsx`](file:///root/soulday-daycare/apps/mobile/app/messages/index.tsx), [`app/messages/chat.tsx`](file:///root/soulday-daycare/apps/mobile/app/messages/chat.tsx)
* **Payload Envío:**
  ```json
  {
    "conversationId": "conv-101",
    "content": "Buenas tardes, confirmo que hoy retira la abuelita a Lucas."
  }
  ```

---

## 7. 🎨 Integración con CMS Payload (Branding Dinámico)

* **Endpoint:** `GET /globals/site-settings?depth=2`
* **Backend:** Payload CMS en puerto `3000` (reenviado por Nginx en `/api/`)
* **Consumo en PWA:** [`app/login.tsx`](file:///root/soulday-daycare/apps/mobile/app/login.tsx)
* **Propósito:** Descarga dinámica de logo oficial, nombre de la guardería, paleta de colores y enlaces sociales directamente administrados desde el CMS sin recompilar la app.
