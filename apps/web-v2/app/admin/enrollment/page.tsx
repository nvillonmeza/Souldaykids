'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import {
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Search,
  Trash2,
  ArrowRightLeft,
  X,
} from 'lucide-react';

export default function EnrollmentV2Page() {
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, cRes, eRes] = await Promise.all([
        api.get('/students').catch(() => ({ data: [] })),
        api.get('/courses').catch(() => ({ data: [] })),
        api.get('/enrollments').catch(() => ({ data: [] })),
      ]);
      setStudents(Array.isArray(sRes.data) ? sRes.data : []);
      setCourses(Array.isArray(cRes.data) ? cRes.data : []);
      setEnrollments(Array.isArray(eRes.data) ? eRes.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const enrollmentByStudent = new Map<string, any>();
  for (const e of enrollments) {
    if (e.status === 'ENROLLED') {
      enrollmentByStudent.set(e.studentId, e);
    }
  }

  const pendingStudents = students.filter((s) => !enrollmentByStudent.has(s.id));

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;
    setSaving(true);
    setMsg(null);
    try {
      const existing = enrollmentByStudent.get(selectedStudentId);
      if (existing) {
        await api.delete(`/enrollments/${existing.id}`);
      }
      await api.post('/enrollments', {
        studentId: selectedStudentId,
        courseId: selectedCourseId,
      });
      setMsg({
        type: 'success',
        text: 'Matrícula guardada. Las cuentas de representantes fueron activadas y se encoló el correo de bienvenida.',
      });
      setSelectedStudentId('');
      setSelectedCourseId('');
      await loadAll();
    } catch (err: any) {
      setMsg({
        type: 'error',
        text: err?.response?.data?.message || 'Error al matricular al alumno.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUnenroll = async (enrollmentId: string, name: string) => {
    if (!confirm(`¿Retirar la matrícula de ${name}? El alumno permanecerá en el directorio como pendiente.`)) return;
    try {
      await api.delete(`/enrollments/${enrollmentId}`);
      setMsg({ type: 'success', text: `Matrícula de ${name} retirada.` });
      await loadAll();
    } catch (err: any) {
      setMsg({
        type: 'error',
        text: err?.response?.data?.message || 'No se pudo retirar la matrícula.',
      });
    }
  };

  const filteredEnrollments = enrollments.filter((enr) => {
    const text = `${enr.student?.firstName || ''} ${enr.student?.lastName || ''} ${enr.course?.name || ''}`;
    return text.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-orange-500" />
          Matriculación y Asignación de Salas
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Asigna o cambia el aula de cada niño; al matricular se activan automáticamente los accesos de mamá y papá.
        </p>
      </div>

      {msg && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-start gap-2.5 ${
            msg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {msg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          )}
          <span className="flex-1">{msg.text}</span>
          <button onClick={() => setMsg(null)}>
            <X className="w-4 h-4 opacity-60 hover:opacity-100" />
          </button>
        </div>
      )}

      {/* Enrollment Form Card */}
      <form
        onSubmit={handleEnroll}
        className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5 space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Alumno ({pendingStudents.length} pendientes · {students.length} total)
          </label>
          <select
            required
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Selecciona un alumno...</option>
            {pendingStudents.length > 0 && (
              <optgroup label="Pendientes de aula">
                {pendingStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName} (Pendiente)
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Ya matriculados (cambiar de sala)">
              {students
                .filter((s) => enrollmentByStudent.has(s.id))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName} — {enrollmentByStudent.get(s.id)?.course?.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Sala / Grupo destino</label>
          <select
            required
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Selecciona una sala...</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={saving || !selectedStudentId || !selectedCourseId}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            <ArrowRightLeft className="w-4 h-4" />
            {saving ? 'Guardando...' : 'Matricular'}
          </button>
        </div>
      </form>

      {/* Active Enrollments Table */}
      <div className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-extrabold text-slate-900">
            Matrículas Activas ({filteredEnrollments.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar alumno o sala..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 px-3">Alumno</th>
                <th className="py-2.5 px-3">Sala Asignada</th>
                <th className="py-2.5 px-3">Representantes Activos</th>
                <th className="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    Cargando matrículas...
                  </td>
                </tr>
              ) : filteredEnrollments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    No hay matrículas registradas.
                  </td>
                </tr>
              ) : (
                filteredEnrollments.map((enr) => {
                  const fullName = `${enr.student?.firstName || ''} ${enr.student?.lastName || ''}`.trim();
                  return (
                    <tr key={enr.id} className="hover:bg-[#fdfbf7]">
                      <td className="py-3 px-3 font-bold text-slate-900">{fullName}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                          {enr.course?.name || '—'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600">
                        {(enr.student?.studentGuardians || []).map((sg: any, idx: number) => (
                          <div key={idx}>{sg.guardian?.user?.email || '—'}</div>
                        ))}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleUnenroll(enr.id, fullName)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Retirar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
