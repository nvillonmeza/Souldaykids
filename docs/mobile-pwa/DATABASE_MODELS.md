# Bases de Datos y Modelos Compartidos - Mobile PWA

Documentación detallada de las bases de datos que soportan la aplicación PWA (`https://educations.souldaykids.com`), los esquemas de tablas, modelos de Prisma, colecciones de MongoDB y el modelo de multi-tenancy.

---

## 🗄️ Arquitectura de Almacenamiento

El ecosistema SoulDay Kids utiliza dos bases de datos complementarias ejecutándose en contenedores Docker:

```mermaid
graph LR
    subgraph "PostgreSQL 15 (soulday-daycare-db:5432)"
        Schema["Schema: koreeduec"]
        Tenants["Tenants (soulday)"]
        Users["Users & TenantUsers"]
        Students["Students & Guardians"]
        DailyLogs["daily_logs (Bitácoras)"]
        Safety["authorized_pickups & medical_records"]
        Finances["invoices & payments"]
        Messaging["conversations & messages"]
        
        Tenants --> Users
        Tenants --> Students
        Tenants --> DailyLogs
        Students --> DailyLogs
        Students --> Safety
        Students --> Finances
    end

    subgraph "MongoDB (soulday-kids-mongodb:27017)"
        CMSDB["DB: soulday-kids"]
        SiteSettings["Globals: site-settings"]
        MediaColl["Collection: media"]
        Appointments["Collection: appointments"]
    end

    AppMobile["PWA Mobile Web (educations.souldaykids.com)"] -->|Transaccional Core / NestJS| Schema
    AppMobile -->|Branding / Settings / Media| CMSDB
```

---

## 1. 🐘 PostgreSQL (Motor Transaccional Principal)

* **Contenedor:** `soulday-daycare-db` (`postgres:15-alpine`)
* **Base de datos:** `postgres`
* **Schema de aplicación:** `koreeduec`
* **Cadena de conexión:** `postgresql://postgres:<DB_PASSWORD>@db:5432/postgres?schema=koreeduec`
* **ORM:** Prisma Client (esquema definido en [`prisma/schema.prisma`](file:///root/soulday-daycare/prisma/schema.prisma))

---

### 1.1 Modelo `Tenant` (Institución)

Define el aislamiento institucional en el sistema:

| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `String (UUID)` | Clave primaria (`tenant-001`) |
| `name` | `String` | `"Soulday Daycare"` |
| `slug` | `String (Unique)` | `"soulday"` (Identificador único en requests) |
| `institutionType` | `Enum: InstitutionType` | `DAYCARE` (Guardería/Cuidado Infantil) |
| `educationLevel` | `Enum: EducationLevel` | `PRESCHOOL` (Inicial/Maternal) |
| `customDomain` | `String?` | `educations.souldaykids.com` |
| `plan` | `Enum: TenantPlan` | `ENTERPRISE` |
| `settings` | `Json?` | Configuración visual, logos, colores |

---

### 1.2 Modelo `User` y `TenantUser` (Usuarios y Roles)

```prisma
model User {
  id           String        @id @default(uuid())
  email        String        @unique
  passwordHash String
  firstName    String
  lastName     String
  phone        String?
  avatarUrl    String?
  isActive     Boolean       @default(true)
  tenants      TenantUser[]
}

model TenantUser {
  id        String    @id @default(uuid())
  tenantId  String
  userId    String
  role      UserRole  // OWNER, ADMIN, TEACHER, STUDENT, GUARDIAN
  createdAt DateTime  @default(now())

  tenant    Tenant    @relation(fields: [tenantId], references: [id])
  user      User      @relation(fields: [userId], references: [id])
}
```

* **Roles en la PWA:**
  * `GUARDIAN`: Padre, madre o tutor legal (solo ve a sus representados).
  * `TEACHER`: Educadora o maestra de aula (crea bitácoras y fotos diarias).
  * `ADMIN` / `OWNER`: Directora o administración del centro.

---

### 1.3 Modelo `Student` y `StudentGuardian`

```prisma
model Student {
  id           String            @id @default(uuid())
  tenantId     String
  firstName    String
  lastName     String
  dateOfBirth  DateTime
  gender       String
  photoUrl     String?
  status       StudentStatus     @default(ACTIVE)
  
  tenant       Tenant            @relation(fields: [tenantId], references: [id])
  guardians    StudentGuardian[]
  dailyLogs    DailyLog[]
  pickups      AuthorizedPickup[]
  medical      MedicalRecord?
  invoices     Invoice[]
}

model StudentGuardian {
  id           String    @id @default(uuid())
  tenantId     String
  studentId    String
  guardianId   String    // Usuario con rol GUARDIAN
  relationship String    // PADRE, MADRE, TUTOR
}
```

---

### 1.4 Modelo `DailyLog` (Bitácora Infantil y Multimedia)

Tabla clave para la funcionalidad del día a día en la guardería:

```prisma
enum DailyLogType {
  FOOD    // Desayuno, almuerzo, colación
  NAP     // Siestas (inicio, fin, calidad de sueño)
  DIAPER  // Cambio de pañal / control de esfínteres
  MOOD    // Estado de ánimo (feliz, inquieto, cansado)
  ENTRY   // Hora de entrada y novedades de recepción
  EXIT    // Hora de retiro y novedades de entrega
  HEALTH  // Temperatura, medicación administrada
}

model DailyLog {
  id        String       @id @default(uuid())
  tenantId  String
  studentId String
  date      DateTime
  type      DailyLogType
  details   Json         // Estructura dinámica de detalle
  staffId   String       // Educadora responsable (TenantUser)

  tenant    Tenant       @relation(fields: [tenantId], references: [id])
  student   Student      @relation(fields: [studentId], references: [id])

  @@map("daily_logs")
}
```

#### Estructura del campo `details` (JSON):
* **FOOD:** `{ "portion": "ALL" | "HALF" | "LITTLE", "menu": "Puré de zapallo", "notes": "...", "photoUrls": [...] }`
* **NAP:** `{ "startTime": "13:00", "endTime": "14:30", "quality": "CALM" }`
* **DIAPER:** `{ "condition": "WET" | "DIRTY" | "BOTH" | "DRY", "time": "11:15" }`
* **HEALTH:** `{ "temperature": "36.8", "medicationGiven": true, "notes": "..." }`

---

### 1.5 Modelos de Seguridad Infantil (`AuthorizedPickup` y `MedicalRecord`)

```prisma
model AuthorizedPickup {
  id           String   @id @default(uuid())
  tenantId     String
  studentId    String
  name         String
  relationship String   // Tía, Abuela, Transporte Escolar
  idCard       String   // Cédula o pasaporte
  phone        String
  photoUrl     String?
  isActive     Boolean  @default(true)
  notes        String?

  @@map("authorized_pickups")
}

model MedicalRecord {
  id                    String   @id @default(uuid())
  tenantId              String
  studentId             String   @unique
  bloodType             String?  // A+, O+, etc.
  allergies             String[] // Array de alergias alimentarias/farmacológicas
  conditions            String[] // Asma, dermatitis, etc.
  medications           String[]
  emergencyContactName  String
  emergencyContactPhone String
  pediatricianName      String?
  pediatricianPhone     String?

  @@map("medical_records")
}
```

---

### 1.6 Modelos de Finanzas y Facturación (`Invoice`, `Payment`)

```prisma
enum InvoiceStatus {
  PENDING
  PAID
  OVERDUE
  CANCELLED
}

model Invoice {
  id        String        @id @default(uuid())
  tenantId  String
  studentId String
  number    String
  concept   String        // Mensualidad Octubre, Matrícula, Materiales
  amount    Decimal       @db.Decimal(10, 2)
  dueDate   DateTime
  status    InvoiceStatus
  payments  Payment[]

  @@map("invoices")
}

model Payment {
  id              String   @id @default(uuid())
  tenantId        String
  invoiceId       String
  amount          Decimal  @db.Decimal(10, 2)
  paymentMethod   String   // TRANSFER, CREDIT_CARD, CASH
  referenceNumber String?
  proofFileUrl    String?  // Comprobante subido por los padres
  confirmedAt     DateTime?

  @@map("payments")
}
```

---

## 2. 🍃 MongoDB (Payload CMS - Contenidos Dinámicos)

* **Contenedor:** `soulday-kids-mongodb` (`mongo:latest`)
* **Base de datos:** `soulday-kids`
* **Puerto interno:** `27017`
* **Consumo desde la PWA:** Exclusivamente lectura vía la API REST del CMS (`https://educations.souldaykids.com/api/*`)

### Colecciones y Globals Relevantes:
1. **`globals/site-settings`**:
   * Almacena datos institucionales de SoulDay Kids (Logotipo SVG/PNG, teléfonos de secretaría, enlaces de WhatsApp, redes sociales, horarios de atención).
   * La PWA consulta este global al inicializar la pantalla de login para asegurar que la identidad gráfica sea siempre la oficial.
2. **`media`**:
   * Archivos estáticos institucionales (imágenes del centro, banners, flyers).
   * Almacenados en disco en `/opt/soulday-kids/shared-data` y expuestos bajo `/cms-media/`.

---

## 3. 🌐 Gestión de Multi-Tenancy

Aunque el sistema base fue concebido como una plataforma educativa SaaS Multi-Tenant (capaz de servir a múltiples colegios y universidades mediante subdominios o el header `x-tenant-domain`), en la configuración actual de SoulDay Kids:

1. **Aislamiento a nivel de Middleware:**
   * En [`TenantMiddleware`](file:///root/soulday-daycare/apps/api/src/core/common/middleware/tenant.middleware.ts), todas las solicitudes son vinculadas automáticamente al registro con `slug: "soulday"` (`tenant-001`).
2. **Filtrado por `tenantId` en Prisma:**
   * Todos los servicios inyectan automáticamente `where: { tenantId }` para garantizar que no existan fugas de datos entre entidades si a futuro se agregan más sucursales o centros infantiles.
