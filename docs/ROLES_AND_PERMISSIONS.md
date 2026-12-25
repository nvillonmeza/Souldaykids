# 🔐 Roles y Permisos - SoulDay Kids

Guía oficial de privilegios para el personal del centro y administración en el ecosistema digital.

## 1. Definición de Perfiles

| Rol | Alcance | Plataforma |
| :--- | :--- | :--- |
| **ADMIN / OWNER** | Control total técnico y financiero. | Web Panel |
| **TEACHER** | Gestión pedagógica y cuidado diario. | Web Panel |
| **GUARDIAN** | Consulta de información del hijo. | Mobile App |

## 2. Restricciones de Visibilidad (Web Panel)

### Profesores (Tías)
Tienen acceso restringido para proteger la privacidad de las familias que no están a su cargo:
- **Educación:** Solo ven alumnos inscritos en sus propias salas/cursos.
- **Médico:** Solo ven fichas de sus propios alumnos.
- **Proyectos:** Ven los proyectos donde participan.
- **Prohibido:** No ven nóminas (RRHH), finanzas (Admin) ni configuración web.

### Padres (Guardian)
- **Acceso Web:** Bloqueado. Su acceso a la intranet web está deshabilitado por seguridad de datos. 
- **Acceso App:** Acceso total a los datos de sus hijos vinculados.

## 3. Seguridad en la API (Logic Layers)
- **Filtro Estricto:** La API (`StudentService.ts`) valida el `role` y `userId` del solicitante. 
- Si un `TEACHER` intenta listar alumnos mediante un script, la API solo le devolverá los vinculados a su ID de profesora en la DB.

---
*Gestión de seguridad avanzada - SoulDay Kids 2026*
