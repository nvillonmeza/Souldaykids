"use client";

import { FormEvent, useEffect, useState } from "react";

type TenantStatus = "ACTIVE" | "SUSPENDED" | "BANNED";
type UserStatus = "ACTIVE" | "INACTIVE";
type UserRole = "OWNER" | "ADMIN" | "TEACHER" | "STUDENT" | "GUARDIAN";

type TenantItem = {
  id: string;
  name: string;
  slug: string;
  ruc: string;
  institutionType: string;
  educationLevel: string;
  plan: string;
  createdAt: string;
  saasStatus: TenantStatus;
  owner: { id: string; email: string; fullName: string } | null;
};

type UserItem = {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
  tenantUsers: Array<{
    tenantId: string;
    role: string;
    status: UserStatus;
    tenant: { name: string; slug: string };
  }>;
};

type TenantDirectory = {
  tenant: {
    id: string;
    name: string;
    slug: string;
    customDomain?: string | null;
    institutionType: string;
    educationLevel: string;
    plan: string;
    saasStatus: TenantStatus;
  };
  directory: {
    users: Array<{
      tenantUserId: string;
      id: string;
      email: string;
      fullName: string;
      role: UserRole;
      status: UserStatus;
      createdAt: string;
    }>;
    summary: {
      totalUsers: number;
      byRole: Record<string, number>;
      byStatus: Record<string, number>;
    };
  };
  metrics: {
    students: number;
    invoices: number;
    payments: number;
    conversations: number;
  };
  recentActivity: Array<{
    id: string;
    at: string;
    type: string;
    summary: string;
  }>;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const TOKEN_KEY = "saas_super_admin_token";

export default function SuperAdminPage() {
  const [token, setToken] = useState<string>("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [tenants, setTenants] = useState<TenantItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string>("");
  const [tenantDirectory, setTenantDirectory] = useState<TenantDirectory | null>(null);

  const [newTenant, setNewTenant] = useState({
    name: "",
    slug: "",
    ruc: "",
    institutionType: "K12",
    regime: "COSTA",
    plan: "FREE",
    educationLevel: "SCHOOL",
    ownerEmail: "",
    ownerFullName: "",
    ownerPassword: "",
    customDomain: "",
  });

  const [newTenantUser, setNewTenantUser] = useState({
    email: "",
    fullName: "",
    password: "",
    role: "ADMIN" as UserRole,
    status: "ACTIVE" as UserStatus,
  });

  useEffect(() => {
    const existing = localStorage.getItem(TOKEN_KEY);
    if (existing) {
      setToken(existing);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void bootstrap(token);
    }
  }, [token]);

  useEffect(() => {
    if (token && selectedTenantId) {
      void loadTenantDirectory(selectedTenantId);
    }
  }, [token, selectedTenantId]);

  async function authFetch(path: string, init?: RequestInit) {
    const headers = new Headers(init?.headers ?? {});
    headers.set("Content-Type", "application/json");
    headers.set("Authorization", `Bearer ${token}`);

    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.message ?? `Error ${res.status}`);
    }

    return res.json();
  }

  async function bootstrap(jwt: string) {
    try {
      setLoading(true);
      setError(null);
      const [meData, tenantData, userData] = await Promise.all([
        fetch(`${API_BASE_URL}/super-admin/me`, {
          headers: { Authorization: `Bearer ${jwt}` },
        }).then(async (res) => {
          if (!res.ok) throw new Error("No autorizado como super admin");
          return res.json();
        }),
        fetch(`${API_BASE_URL}/super-admin/tenants`, {
          headers: { Authorization: `Bearer ${jwt}` },
        }).then(async (res) => {
          if (!res.ok) throw new Error("No se pudieron cargar tenants");
          return res.json();
        }),
        fetch(`${API_BASE_URL}/super-admin/users`, {
          headers: { Authorization: `Bearer ${jwt}` },
        }).then(async (res) => {
          if (!res.ok) throw new Error("No se pudieron cargar usuarios");
          return res.json();
        }),
      ]);

      setMe(meData);
      setTenants(tenantData.data ?? []);
      setUsers(userData.data ?? []);
      const firstTenantId = tenantData.data?.[0]?.id ?? "";
      setSelectedTenantId((prev) => prev || firstTenantId);
    } catch (e: any) {
      setError(e?.message ?? "No autorizado");
      localStorage.removeItem(TOKEN_KEY);
      setToken("");
      setMe(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        throw new Error("Credenciales inválidas");
      }

      const data = await res.json();
      localStorage.setItem(TOKEN_KEY, data.access_token);
      setToken(data.access_token);
      setEmail("");
      setPassword("");
    } catch (e: any) {
      setError(e?.message ?? "Error de login");
    } finally {
      setLoading(false);
    }
  }

  async function refreshData() {
    if (!token) return;
    await bootstrap(token);
    if (selectedTenantId) {
      await loadTenantDirectory(selectedTenantId);
    }
  }

  async function loadTenantDirectory(tenantId: string) {
    if (!tenantId) {
      setTenantDirectory(null);
      return;
    }
    const data = await authFetch(`/super-admin/tenants/${tenantId}/directory`);
    setTenantDirectory(data);
  }

  async function createTenant(e: FormEvent) {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const payload = {
        ...newTenant,
        customDomain: newTenant.customDomain.trim() || undefined,
      };
      await authFetch("/super-admin/tenants", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setNewTenant({
        name: "",
        slug: "",
        ruc: "",
        institutionType: "K12",
        regime: "COSTA",
        plan: "FREE",
        educationLevel: "SCHOOL",
        ownerEmail: "",
        ownerFullName: "",
        ownerPassword: "",
        customDomain: "",
      });

      await refreshData();
    } catch (e: any) {
      setError(e?.message ?? "Error creando tenant");
    } finally {
      setLoading(false);
    }
  }

  async function setTenantStatus(tenantId: string, status: TenantStatus) {
    try {
      setLoading(true);
      setError(null);
      await authFetch(`/super-admin/tenants/${tenantId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await refreshData();
    } catch (e: any) {
      setError(e?.message ?? "Error actualizando tenant");
    } finally {
      setLoading(false);
    }
  }

  async function setUserStatus(userId: string, status: UserStatus) {
    try {
      setLoading(true);
      setError(null);
      await authFetch(`/super-admin/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await refreshData();
    } catch (e: any) {
      setError(e?.message ?? "Error actualizando usuario");
    } finally {
      setLoading(false);
    }
  }

  async function createTenantUser(e: FormEvent) {
    e.preventDefault();
    if (!selectedTenantId) {
      setError("Selecciona una institución");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      await authFetch(`/super-admin/tenants/${selectedTenantId}/users`, {
        method: "POST",
        body: JSON.stringify(newTenantUser),
      });
      setNewTenantUser({
        email: "",
        fullName: "",
        password: "",
        role: "ADMIN",
        status: "ACTIVE",
      });
      await Promise.all([refreshData(), loadTenantDirectory(selectedTenantId)]);
    } catch (e: any) {
      setError(e?.message ?? "Error creando usuario de tenant");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setMe(null);
    setTenants([]);
    setUsers([]);
  }

  if (!token || !me) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="bg-white shadow-sm rounded-xl p-6 w-full max-w-md space-y-4 border">
          <h1 className="text-2xl font-bold">Super Admin SaaS</h1>
          <p className="text-sm text-slate-600">Acceso global a administración multi-tenant</p>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <input
            className="w-full border rounded-md px-3 py-2"
            type="email"
            placeholder="superadmin@tuempresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="w-full border rounded-md px-3 py-2"
            type="password"
            placeholder="******"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-slate-900 text-white rounded-md px-3 py-2 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 space-y-6">
      <div className="bg-white border rounded-xl p-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Panel Super Admin SaaS</h1>
          <p className="text-sm text-slate-600">{me.fullName} ({me.email})</p>
        </div>
        <button onClick={logout} className="px-3 py-2 rounded-md border bg-white hover:bg-slate-50">
          Cerrar sesión
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3">{error}</div>}

      <section className="bg-white border rounded-xl p-4 space-y-3">
        <h2 className="text-lg font-semibold">Crear Tenant</h2>
        <form onSubmit={createTenant} className="grid md:grid-cols-3 gap-3">
          <input className="border rounded-md px-3 py-2" placeholder="Nombre" value={newTenant.name} onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })} required />
          <input className="border rounded-md px-3 py-2" placeholder="Slug" value={newTenant.slug} onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value })} required />
          <input className="border rounded-md px-3 py-2" placeholder="RUC" value={newTenant.ruc} onChange={(e) => setNewTenant({ ...newTenant, ruc: e.target.value })} required />
          <input className="border rounded-md px-3 py-2" placeholder="Dominio (opcional) ej. colegio.ec" value={newTenant.customDomain} onChange={(e) => setNewTenant({ ...newTenant, customDomain: e.target.value })} />

          <select className="border rounded-md px-3 py-2" value={newTenant.institutionType} onChange={(e) => setNewTenant({ ...newTenant, institutionType: e.target.value })}>
            <option value="K12">K12</option><option value="UNIVERSITY">UNIVERSITY</option><option value="DAYCARE">DAYCARE</option><option value="ACADEMY">ACADEMY</option>
          </select>
          <select className="border rounded-md px-3 py-2" value={newTenant.regime} onChange={(e) => setNewTenant({ ...newTenant, regime: e.target.value })}>
            <option value="COSTA">COSTA</option><option value="SIERRA">SIERRA</option><option value="AMAZONIA">AMAZONIA</option><option value="INSULAR">INSULAR</option>
          </select>
          <select className="border rounded-md px-3 py-2" value={newTenant.plan} onChange={(e) => setNewTenant({ ...newTenant, plan: e.target.value })}>
            <option value="FREE">FREE</option><option value="PRO">PRO</option><option value="ENTERPRISE">ENTERPRISE</option>
          </select>

          <select className="border rounded-md px-3 py-2" value={newTenant.educationLevel} onChange={(e) => setNewTenant({ ...newTenant, educationLevel: e.target.value })}>
            <option value="PRESCHOOL">PRESCHOOL</option><option value="SCHOOL">SCHOOL</option><option value="UNIVERSITY">UNIVERSITY</option>
          </select>
          <input className="border rounded-md px-3 py-2" placeholder="Owner email" type="email" value={newTenant.ownerEmail} onChange={(e) => setNewTenant({ ...newTenant, ownerEmail: e.target.value })} required />
          <input className="border rounded-md px-3 py-2" placeholder="Owner nombre" value={newTenant.ownerFullName} onChange={(e) => setNewTenant({ ...newTenant, ownerFullName: e.target.value })} required />

          <input className="border rounded-md px-3 py-2 md:col-span-2" placeholder="Owner password" type="password" value={newTenant.ownerPassword} onChange={(e) => setNewTenant({ ...newTenant, ownerPassword: e.target.value })} required />
          <button type="submit" className="bg-slate-900 text-white rounded-md px-3 py-2 disabled:opacity-60" disabled={loading}>{loading ? "Guardando..." : "Crear Tenant"}</button>
        </form>
      </section>

      <section className="bg-white border rounded-xl p-4 space-y-3">
        <h2 className="text-lg font-semibold">Directorio de Actividad por Institución</h2>
        <div className="flex gap-2">
          <select
            className="border rounded-md px-3 py-2 min-w-[280px]"
            value={selectedTenantId}
            onChange={(e) => setSelectedTenantId(e.target.value)}
          >
            <option value="">Selecciona institución...</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.slug})
              </option>
            ))}
          </select>
          <button
            className="px-3 py-2 border rounded-md bg-white hover:bg-slate-50"
            onClick={() => selectedTenantId && loadTenantDirectory(selectedTenantId)}
          >
            Cargar directorio
          </button>
        </div>

        <form onSubmit={createTenantUser} className="grid md:grid-cols-5 gap-2 pt-2">
          <input className="border rounded-md px-3 py-2" type="email" placeholder="Email usuario" value={newTenantUser.email} onChange={(e) => setNewTenantUser({ ...newTenantUser, email: e.target.value })} required />
          <input className="border rounded-md px-3 py-2" placeholder="Nombre completo" value={newTenantUser.fullName} onChange={(e) => setNewTenantUser({ ...newTenantUser, fullName: e.target.value })} required />
          <input className="border rounded-md px-3 py-2" type="password" placeholder="Password" value={newTenantUser.password} onChange={(e) => setNewTenantUser({ ...newTenantUser, password: e.target.value })} required />
          <select className="border rounded-md px-3 py-2" value={newTenantUser.role} onChange={(e) => setNewTenantUser({ ...newTenantUser, role: e.target.value as UserRole })}>
            <option value="OWNER">OWNER</option>
            <option value="ADMIN">ADMIN</option>
            <option value="TEACHER">TEACHER</option>
            <option value="STUDENT">STUDENT</option>
            <option value="GUARDIAN">GUARDIAN</option>
          </select>
          <button type="submit" className="bg-slate-900 text-white rounded-md px-3 py-2 disabled:opacity-60" disabled={loading || !selectedTenantId}>
            Crear usuario en institución
          </button>
        </form>

        {tenantDirectory && (
          <div className="space-y-3">
            <div className="text-sm text-slate-700">
              <strong>{tenantDirectory.tenant.name}</strong> | slug: {tenantDirectory.tenant.slug}
              {tenantDirectory.tenant.customDomain ? ` | dominio: ${tenantDirectory.tenant.customDomain}` : ""}
            </div>
            <div className="grid md:grid-cols-4 gap-2 text-sm">
              <div className="border rounded-md p-2">Usuarios: <strong>{tenantDirectory.directory.summary.totalUsers}</strong></div>
              <div className="border rounded-md p-2">Estudiantes: <strong>{tenantDirectory.metrics.students}</strong></div>
              <div className="border rounded-md p-2">Facturas: <strong>{tenantDirectory.metrics.invoices}</strong></div>
              <div className="border rounded-md p-2">Pagos: <strong>{tenantDirectory.metrics.payments}</strong></div>
            </div>
            <div className="text-xs text-slate-600">
              Roles: {Object.entries(tenantDirectory.directory.summary.byRole).map(([k, v]) => `${k}:${v}`).join(" | ") || "Sin usuarios"}
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="border rounded-md p-3">
                <h3 className="font-medium mb-2">Usuarios del tenant</h3>
                <div className="max-h-64 overflow-auto text-sm space-y-1">
                  {tenantDirectory.directory.users.map((u) => (
                    <div key={u.tenantUserId} className="border-b pb-1">
                      {u.fullName} ({u.email}) | {u.role} | {u.status}
                    </div>
                  ))}
                </div>
              </div>
              <div className="border rounded-md p-3">
                <h3 className="font-medium mb-2">Actividad reciente</h3>
                <div className="max-h-64 overflow-auto text-sm space-y-1">
                  {tenantDirectory.recentActivity.map((a) => (
                    <div key={a.id} className="border-b pb-1">
                      [{new Date(a.at).toLocaleString()}] {a.type} - {a.summary}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="bg-white border rounded-xl p-4 space-y-3">
        <h2 className="text-lg font-semibold">Tenants</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Tenant</th><th>Plan</th><th>Nivel</th><th>Owner</th><th>Estado SaaS</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="py-2">{t.name}<div className="text-xs text-slate-500">{t.slug}</div></td>
                  <td>{t.plan}</td>
                  <td>{t.educationLevel}</td>
                  <td>{t.owner?.email ?? "-"}</td>
                  <td>{t.saasStatus}</td>
                  <td className="space-x-2">
                    <button className="px-2 py-1 border rounded" onClick={() => setTenantStatus(t.id, "ACTIVE")}>Activar</button>
                    <button className="px-2 py-1 border rounded" onClick={() => setTenantStatus(t.id, "SUSPENDED")}>Suspender</button>
                    <button className="px-2 py-1 border rounded bg-red-50" onClick={() => setTenantStatus(t.id, "BANNED")}>Banear</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border rounded-xl p-4 space-y-3">
        <h2 className="text-lg font-semibold">Usuarios</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Usuario</th><th>Tenants</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b align-top">
                  <td className="py-2">{u.fullName}<div className="text-xs text-slate-500">{u.email}</div></td>
                  <td>
                    {u.tenantUsers.length === 0 ? (
                      <span className="text-xs text-slate-500">Sin asignaciones</span>
                    ) : (
                      u.tenantUsers.map((tu) => (
                        <div key={`${tu.tenantId}-${tu.role}`} className="text-xs">
                          {tu.tenant.slug} | {tu.role} | {tu.status}
                        </div>
                      ))
                    )}
                  </td>
                  <td className="space-x-2 py-2">
                    <button className="px-2 py-1 border rounded" onClick={() => setUserStatus(u.id, "ACTIVE")}>Activar</button>
                    <button className="px-2 py-1 border rounded bg-red-50" onClick={() => setUserStatus(u.id, "INACTIVE")}>Inactivar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
