# Módulo Super Admin SaaS (Integración Externa)

Este módulo está diseñado para que un panel externo (por ejemplo `admin.korevix.com`) administre SistemaEDU vía API.

## Objetivo

Permitir administración SaaS multi-tenant centralizada:
- Crear tenants.
- Cambiar estado SaaS de tenants (`ACTIVE`, `SUSPENDED`, `BANNED`).
- Cambiar plan del tenant (`FREE`, `PRO`, `ENTERPRISE`).
- Listar usuarios globales y activar/inactivar sus vínculos tenant.

## Arquitectura de acceso

El módulo acepta 2 formas de autenticación:

1. JWT de usuario super admin
- Header: `Authorization: Bearer <token>`
- El email del usuario debe estar en `SUPER_ADMIN_EMAILS`.

2. API key de integración (recomendado para panel externo)
- Header: `x-super-admin-key: <SUPER_ADMIN_API_KEY>`
- No depende de login interactivo de SistemaEDU.

## Variables de entorno

- `SUPER_ADMIN_EMAILS`: lista de emails separados por coma.
- `SUPER_ADMIN_API_KEY`: clave para integraciones server-to-server.

## Endpoints

Base: `/super-admin`

- `GET /me`
- `GET /tenants?status=&search=&page=&limit=`
- `POST /tenants`
- `GET /tenants/:id`
- `PATCH /tenants/:id/status`
- `PATCH /tenants/:id/plan`
- `GET /users?search=&tenantId=&role=&status=&page=&limit=`
- `PATCH /users/:id/status`

## Contratos clave

### Crear tenant

`POST /super-admin/tenants`

```json
{
  "name": "Academia North",
  "slug": "academia-north",
  "ruc": "0999999999001",
  "institutionType": "K12",
  "regime": "COSTA",
  "plan": "PRO",
  "educationLevel": "SCHOOL",
  "ownerEmail": "owner@north.com",
  "ownerFullName": "Owner North",
  "ownerPassword": "secret123"
}
```

### Suspender/Banear/Activar tenant

`PATCH /super-admin/tenants/:id/status`

```json
{ "status": "SUSPENDED" }
```

### Cambiar plan tenant

`PATCH /super-admin/tenants/:id/plan`

```json
{ "plan": "ENTERPRISE" }
```

## Efecto runtime del estado SaaS

El middleware de tenant bloquea tráfico tenant cuando `saasStatus` es:
- `SUSPENDED`
- `BANNED`

Esto evita que el tenant siga operando aunque su app esté desplegada.

## Recomendación para integrar en `admin.korevix.com`

1. Consumir la API con `x-super-admin-key` desde backend del panel central.
2. No exponer `SUPER_ADMIN_API_KEY` en frontend.
3. Implementar en tu panel central pantallas equivalentes a:
- Tenants list + filtros + estado + plan.
- Tenant detail con métricas.
- Usuarios globales y activación/inactivación.
4. Agregar auditoría en tu panel central (quién cambió estado/plan y cuándo).

