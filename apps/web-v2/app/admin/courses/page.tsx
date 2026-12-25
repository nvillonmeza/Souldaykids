'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { LayoutGrid, Plus, Trash2, Users, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function CoursesV2Page() {
  const [courses, setCourses] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    academicPeriodId: '',
    responsibleTeacher: '',
    capacity: 15,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, pRes, stRes] = await Promise.all([
        api.get('/courses').catch(() => ({ data: [] })),
        api.get('/academic-periods').catch(() => ({ data: [] })),
        api.get('/staff').catch(() => ({ data: [] })),
      ]);
      const cList = Array.isArray(cRes.data) ? cRes.data : [];
      const pList = Array.isArray(pRes.data) ? pRes.data : [];
      setCourses(cList);
      setPeriods(pList);
      setStaff(Array.isArray(stRes.data) ? stRes.data : []);
      if (pList.length > 0 && !form.academicPeriodId) {
        setForm((prev) => ({ ...prev, academicPeriodId: pList[0].id }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await api.post('/courses', {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        academicPeriodId: form.academicPeriodId || periods[0]?.id,
        responsibleTeacher: form.responsibleTeacher || undefined,
        capacity: Number(form.capacity) || 15,
      });
      setForm({
        name: '',
        description: '',
        academicPeriodId: periods[0]?.id || '',
        responsibleTeacher: '',
        capacity: 15,
      });
      setShowForm(false);
      setMsg({ type: 'success', text: 'Sala creada correctamente.' });
      await loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Error al crear la sala.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar la sala "${name}"?`)) return;
    try {
      await api.delete(`/courses/${id}`);
      setMsg({ type: 'success', text: `Sala "${name}" eliminada.` });
      await loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'No se pudo eliminar la sala.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-orange-500" />
            Salas y Grupos ({courses.length})
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Organiza las aulas de la guardería, su capacidad y educadora responsable.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 self-start"
        >
          <Plus className="w-4 h-4" /> Nueva Sala
        </button>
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

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Nombre de la sala (ej. Maternal A)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            placeholder="Descripción (ej. 1 a 2 años)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={form.responsibleTeacher}
            onChange={(e) => setForm({ ...form, responsibleTeacher: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">Educadora responsable (opcional)</option>
            {staff.map((t) => (
              <option key={t.id} value={t.userId || t.id}>
                {t.user?.fullName || t.fullName || t.email}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={60}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              className="w-28 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 px-4 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 disabled:opacity-50"
            >
              {saving ? 'Creando...' : 'Guardar Sala'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-slate-400 py-8 text-center">Cargando salas...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-extrabold text-slate-900 text-lg">{c.name}</h3>
                  <button
                    onClick={() => handleDelete(c.id, c.name)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    title="Eliminar sala"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {c.description && <p className="text-xs text-slate-500">{c.description}</p>}
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-orange-500" />
                  {c._count?.enrollments ?? c.enrollments?.length ?? 0} alumnos
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  Cap. {c.capacity || 15}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
