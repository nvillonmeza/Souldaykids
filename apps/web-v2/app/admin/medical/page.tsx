'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Heart, Search, Edit3, X, CheckCircle2, AlertCircle } from 'lucide-react';

export default function MedicalV2Page() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({
    bloodType: '',
    allergies: '',
    pediatricianName: '',
    pediatricianPhone: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/students');
      setStudents(Array.isArray(res.data) ? res.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const openEditor = async (student: any) => {
    setMsg(null);
    try {
      const res = await api.get(`/students/${student.id}/safety/medical`).catch(() => ({ data: null }));
      const m = res.data || {};
      setEditing(student);
      setForm({
        bloodType: m.bloodType || 'N/A',
        allergies: m.allergies || 'Ninguna registrada',
        pediatricianName: m.pediatricianName || '',
        pediatricianPhone: m.pediatricianPhone || '',
        emergencyContactName: m.emergencyContactName || '',
        emergencyContactPhone: m.emergencyContactPhone || '',
      });
    } catch {
      setMsg({ type: 'error', text: 'No se pudo cargar la ficha médica.' });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await api.put(`/students/${editing.id}/safety/medical`, form);
      setMsg({
        type: 'success',
        text: `Ficha médica de ${editing.firstName} ${editing.lastName} actualizada.`,
      });
      setEditing(null);
    } catch {
      setMsg({ type: 'error', text: 'Error al guardar la ficha médica.' });
    } finally {
      setSaving(false);
    }
  };

  const filtered = students.filter((s) =>
    `${s.firstName} ${s.lastName} ${s.identification || ''}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Heart className="w-6 h-6 text-rose-500" />
          Salud, Alergias y Emergencias
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Consulta y actualiza tipo de sangre, alergias, pediatra y contacto de emergencia de cada niño.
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
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar alumno..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        {loading ? (
          <p className="text-sm text-slate-400 py-6 text-center">Cargando fichas...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-[#fdfbf7] border border-[#ece5d9] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {s.firstName} {s.lastName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {s.enrollments?.[0]?.course?.name || 'Pendiente de aula'}
                  </div>
                </div>
                <button
                  onClick={() => openEditor(s)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#ece5d9] text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-700"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Ficha Médica
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3.5 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">
                Ficha Médica — {editing.firstName} {editing.lastName}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">Tipo de sangre</label>
                <input
                  value={form.bloodType}
                  onChange={(e) => setForm({ ...form, bloodType: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Pediatra</label>
                <input
                  value={form.pediatricianName}
                  onChange={(e) => setForm({ ...form, pediatricianName: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Alergias y observaciones</label>
              <textarea
                rows={3}
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600">Tel. Pediatra</label>
                <input
                  value={form.pediatricianPhone}
                  onChange={(e) => setForm({ ...form, pediatricianPhone: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Contacto Emergencia</label>
                <input
                  value={form.emergencyContactName}
                  onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">Tel. Emergencia</label>
              <input
                value={form.emergencyContactPhone}
                onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800"
            >
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
