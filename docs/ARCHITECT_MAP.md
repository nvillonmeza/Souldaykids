# 🏗️ SoulDay Kids - Mapa Arquitectónico

Este documento describe la infraestructura y el flujo de datos del ecosistema SoulDay Kids, integrando la gestión administrativa, pedagógica y la comunicación con las familias.

## 1. Componentes del Sistema

| Componente | Tecnología | Función Principal | Puerto |
| :--- | :--- | :--- | :--- |
| **API Backend** | NestJS + Prisma | Lógica de negocio, autenticación y base de datos. | 3200 |
| **Web Admin Panel** | Next.js (Turbo) | Intranet para personal del centro y dueños. | 3100 |
| **Mobile App** | React Native / Flutter | Interfaz para Padres y Profesoras. | API 3200 |
| **CMS Public Web** | Payload CMS | Gestión de contenido de la web souldaykids.com. | 3000 |
| **Mail Bridge** | Node.js | Microservicio para envío de notificaciones por email. | 4000 |

## 2. Flujo de Datos Crítico

### A. Inscripción y Login de Padres
1. El Admin registra al niño en el **Admin Panel** (`/dashboard/enrollment`).
2. El **API** detecta si el padre es nuevo o existente.
3. Se invoca al **Mail Bridge** para enviar credenciales o aviso de vinculación.
4. El Padre loguea en la **App**, recibe un JWT con el listado de hijos (`children: []`).

### B. Gestión Pedagógica (Tías)
1. La Profesora loguea en la **Intranet Web**.
2. El sistema filtra los alumnos usando su `userId` (Solo ve alumnos de sus propios cursos).
3. La Profesora sube bitácoras que se guardan en la DB y se notifican a la App.

## 3. Infraestructura Docker
El sistema corre bajo dos orquestadores principales:
- `docker-compose.yml`: Servicios core (DB, API, WebPanel, Nginx).
- `docker-compose-kids.yml`: Servicios de contenido (Mongo, CMS, MailBridge).

---
*Última actualización: Abril 2026*
