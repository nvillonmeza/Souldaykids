'use client';

import { useEffect, useState } from 'react';
import { Mail, Plus, Trash2, ExternalLink, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function CorporateMailV2Page() {
  const [accounts, setAccounts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailUser, setEmailUser] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const authHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mail-manager/accounts', { headers: authHeaders() });
      const data = await res.json();
      setAccounts(Array.isArray(data?.accounts) ? data.accounts : []);
    } catch {
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const fullEmail = emailUser.includes('@')
      ? emailUser.trim().toLowerCase()
      : `${emailUser.trim().toLowerCase()}@souldaykids.com`;
    try {
      const res = await fetch('/api/mail-manager/accounts', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ email: fullEmail, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Error al crear buzón');
      setEmailUser('');
      setPassword('');
      setMsg({ type: 'success', text: `Buzón ${fullEmail} creado correctamente.` });
      await loadAccounts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.message || 'Error al crear buzón.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (email: string) => {
    if (!confirm(`¿Eliminar el buzón corporativo ${email}?`)) return;
    try {
      const res = await fetch('/api/mail-manager/accounts', {
        method: 'DELETE',
        headers: authHeaders(),
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error('Error al eliminar');
      setMsg({ type: 'success', text: `Buzón ${email} eliminado.` });
      await loadAccounts();
    } catch {
      setMsg({ type: 'error', text: 'No se pudo eliminar el buzón.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Mail className="w-6 h-6 text-orange-500" />
            Correos Corporativos @souldaykids.com
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Gestiona cuentas de correo corporativo con autenticación segura JWT.
          </p>
        </div>
        <a
          href="https://mail.souldaykids.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 self-start"
        >
          Abrir Webmail <ExternalLink className="w-4 h-4" />
        </a>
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

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3"
      >
        <div className="md:col-span-5 flex items-center">
          <input
            required
            value={emailUser}
            onChange={(e) => setEmailUser(e.target.value)}
            placeholder="usuario (ej. direccion)"
            className="w-full px-3.5 py-2.5 rounded-l-xl border border-slate-300 text-sm"
          />
          <span className="px-3 py-2.5 bg-slate-100 border border-l-0 border-slate-300 rounded-r-xl text-xs font-bold text-slate-600">
            @souldaykids.com
          </span>
        </div>
        <input
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña (mín. 8 caracteres)"
          className="md:col-span-4 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="md:col-span-3 py-2.5 px-4 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 inline-flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> {saving ? 'Creando...' : 'Crear Buzón'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-3">
        <h2 className="font-extrabold text-slate-900">Buzones Activos ({accounts.length})</h2>
        {loading ? (
          <p className="text-sm text-slate-400">Cargando buzones...</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {accounts.map((acc) => (
              <div key={acc} className="py-3 flex items-center justify-between text-sm">
                <span className="font-bold text-slate-900">{acc}</span>
                <button
                  onClick={() => handleDelete(acc)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
