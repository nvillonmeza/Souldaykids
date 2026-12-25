'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import {
  Utensils,
  Plus,
  Trash2,
  Camera,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

const LOG_TYPES = [
  { value: 'FOOD', label: 'Alimentación', badge: 'bg-orange-100 text-orange-800' },
  { value: 'NAP', label: 'Siesta', badge: 'bg-violet-100 text-violet-800' },
  { value: 'DIAPER', label: 'Pañal / Baño', badge: 'bg-amber-100 text-amber-800' },
  { value: 'MOOD', label: 'Ánimo / Actividad', badge: 'bg-sky-100 text-sky-800' },
  { value: 'HEALTH', label: 'Salud', badge: 'bg-rose-100 text-rose-800' },
  { value: 'ENTRY', label: 'Ingreso', badge: 'bg-emerald-100 text-emerald-800' },
  { value: 'EXIT', label: 'Salida', badge: 'bg-blue-100 text-blue-800' },
];

export default function DailyLogsV2Page() {
  const [students, setStudents] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStudent, setFilterStudent] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [type, setType] = useState('MOOD');
  const [notes, setNotes] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, lRes] = await Promise.all([
        api.get('/students').catch(() => ({ data: [] })),
        api.get('/daily-logs').catch(() => ({ data: [] })),
      ]);
      setStudents(Array.isArray(sRes.data) ? sRes.data : []);
      setLogs(Array.isArray(lRes.data) ? lRes.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/daily-logs/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMediaUrl(res.data?.url || '');
      setMsg({ type: 'success', text: 'Archivo optimizado (WebP/R2) y listo para publicar.' });
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Error al subir archivo.' });
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !notes.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      await api.post('/daily-logs', {
        studentId: selectedStudentId,
        date: new Date().toISOString(),
        type,
        details: {
          notes: notes.trim(),
          ...(mediaUrl ? { mediaUrl, photoUrl: mediaUrl } : {}),
        },
      });
      setNotes('');
      setMediaUrl('');
      setMsg({ type: 'success', text: 'Registro publicado en la bitácora diaria.' });
      await loadAll();
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Error al publicar.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este registro de bitácora?')) return;
    try {
      await api.delete(`/daily-logs/${id}`);
      await loadAll();
    } catch {
      setMsg({ type: 'error', text: 'No se pudo eliminar el registro.' });
    }
  };

  const filteredLogs = filterStudent
    ? logs.filter((l) => l.studentId === filterStudent)
    : logs;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Utensils className="w-6 h-6 text-orange-500" />
          Bitácora Diaria
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Publica actividades, comidas, siestas y fotos optimizadas automáticamente a WebP y replicadas en R2.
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

      {/* New Log Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select
            required
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="">Selecciona un alumno...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName}
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {LOG_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <textarea
          required
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Describe la actividad, comida, siesta o novedad..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#ece5d9] bg-[#fdfbf7] text-xs font-bold text-slate-700 cursor-pointer hover:border-orange-300">
            <Camera className="w-4 h-4 text-orange-500" />
            {uploading ? 'Optimizando y subiendo...' : mediaUrl ? 'Archivo adjunto listo ✓' : 'Adjuntar foto o video'}
            <input type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Publicando...' : 'Publicar en Bitácora'}
          </button>
        </div>
      </form>

      {/* Feed */}
      <div className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-extrabold text-slate-900">
            Últimos Registros ({filteredLogs.length})
          </h2>
          <select
            value={filterStudent}
            onChange={(e) => setFilterStudent(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white w-full sm:w-64"
          >
            <option value="">Todos los alumnos</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400 text-center py-6">Cargando bitácora...</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLogs.map((log) => {
              const meta = LOG_TYPES.find((t) => t.value === log.type) || LOG_TYPES[3];
              const d = log.details || {};
              const img = d.photoUrl || d.mediaUrl;
              return (
                <div key={log.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${meta.badge}`}>
                        {meta.label}
                      </span>
                      <span className="font-bold text-slate-900 text-sm">
                        {log.student?.firstName} {log.student?.lastName}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(log.date).toLocaleString('es-EC')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">
                      {d.notes || d.comment || d.description || JSON.stringify(d)}
                    </p>
                    {img && (
                      <img
                        src={img}
                        alt="Adjunto"
                        className="mt-2 max-h-48 rounded-xl border border-slate-200 object-cover"
                      />
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(log.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
