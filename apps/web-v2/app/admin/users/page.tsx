'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Shield, Search, KeyRound, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function UsersV2Page() {
  const [members, setMembers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/staff?all=true');
      setMembers(Array.isArray(res.data) ? res.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetPassword = async (member: any) => {
    const pwd = prompt(
      `Nueva contraseña para ${member.user?.email || member.email} (por defecto Soulday2026!):`,
      'Soulday2026!',
    );
    if (!pwd || !pwd.trim()) return;
    try {
      await api.patch(`/staff/${member.id}`, { password: pwd.trim() });
      setMsg({
        type: 'success',
        text: `Contraseña actualizada para ${member.user?.email || member.email}.`,
      });
    } catch (err: any) {
      setMsg({
        type: 'error',
        text: err?.response?.data?.message || 'Error al actualizar contraseña.',
      });
    }
  };

  const filtered = members.filter((m) => {
    if (roleFilter !== 'ALL' && m.role !== roleFilter) return false;
    const text = `${m.user?.fullName || ''} ${m.user?.email || ''} ${m.role || ''} ${(m.linkedStudents || []).map((s: any) => s.fullName).join(' ')}`;
    return text.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Shield className="w-6 h-6 text-orange-500" />
          Equipo y Accesos ({filtered.length})
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Administra accesos de administración, educadoras y representantes (con alumno vinculado visible).
        </p>
      </div>

      {msg && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-center gap-2.5 ${
            msg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {msg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
          <span className="flex-1">{msg.text}</span>
          <button onClick={() => setMsg(null)}>
            <X className="w-4 h-4 opacity-60" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, correo o alumno..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="ALL">Todos los roles</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
            <option value="TEACHER">Educadoras / Tías</option>
            <option value="GUARDIAN">Padres / Representantes</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 px-3">Usuario</th>
                <th className="py-2.5 px-3">Rol</th>
                <th className="py-2.5 px-3">Alumno Asociado</th>
                <th className="py-2.5 px-3 text-right">Contraseña</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#fdfbf7]">
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{m.user?.fullName || '—'}</div>
                      <div className="text-xs text-slate-500">{m.user?.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                        {m.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      {(m.linkedStudents || []).length > 0
                        ? m.linkedStudents.map((s: any) => s.fullName).join(', ')
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => resetPassword(m)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:border-orange-300"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-orange-500" /> Cambiar clave
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
