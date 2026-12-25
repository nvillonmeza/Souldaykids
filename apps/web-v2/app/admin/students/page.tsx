'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Search, Download, Baby } from 'lucide-react';

export default function AdminStudentsV2() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/students')
      .then((res) => setStudents(Array.isArray(res.data) ? res.data : []))
      .catch(() => setStudents([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter((s) =>
    `${s.firstName} ${s.lastName} ${s.identification || ''} ${s.enrollments?.[0]?.course?.name || ''}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const exportCsv = () => {
    const header = ['Nombre', 'Apellido', 'Cedula', 'Aula', 'Representantes'];
    const rows = filtered.map((s) => {
      const course = s.enrollments?.[0]?.course?.name || 'Sin aula';
      const guardians = (s.studentGuardians || [])
        .map((sg: any) => `${sg.guardian?.user?.fullName || ''} (${sg.guardian?.user?.email || ''})`)
        .join(' / ');
      return [s.firstName, s.lastName, s.identification || '', course, guardians]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alumnos-soulday-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Baby className="w-6 h-6 text-orange-500" />
            Alumnos y Familias ({filtered.length})
          </h1>
          <p className="text-sm text-slate-500">
            Directorio limpio conectado a la ficha única de SoulDay Kids.
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 self-start"
        >
          <Download className="w-4 h-4" /> Exportar CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#ece5d9] p-4 shadow-sm space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar alumno, cédula o aula..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 px-3">Alumno</th>
                <th className="py-2.5 px-3">Cédula</th>
                <th className="py-2.5 px-3">Aula</th>
                <th className="py-2.5 px-3">Representantes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    Cargando alumnos...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    Sin resultados
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#fdfbf7]">
                    <td className="py-3 px-3 font-bold text-slate-900">
                      {s.firstName} {s.lastName}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{s.identification || '—'}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700">
                        {s.enrollments?.[0]?.course?.name || 'Pendiente'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      {(s.studentGuardians || []).map((sg: any) => (
                        <div key={sg.id}>
                          <span className="font-semibold">{sg.guardian?.user?.fullName}</span>{' '}
                          <span className="text-slate-400">{sg.guardian?.user?.email}</span>
                        </div>
                      ))}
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
