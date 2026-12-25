'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import {
  Baby,
  QrCode,
  CheckCircle2,
  Clock,
  ArrowRight,
  Users,
  Sparkles,
} from 'lucide-react';

export default function AdminDashboardV2() {
  const [students, setStudents] = useState<any[]>([]);
  const [qrLogs, setQrLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [stRes, qrRes] = await Promise.all([
          api.get('/students').catch(() => ({ data: [] })),
          api.get('/attendance/qr/today').catch(() => ({ data: [] })),
        ]);
        setStudents(Array.isArray(stRes.data) ? stRes.data : []);
        setQrLogs(Array.isArray(qrRes.data) ? qrRes.data : []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const enrolledCount = students.filter((s) => (s.enrollments || []).length > 0).length;
  const pendingCount = students.length - enrolledCount;
  const checkInsToday = qrLogs.filter((l) => l.action === 'CHECK_IN').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Vista en vivo · Datos reales
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            Hoy en SoulDay Kids
          </h1>
        </div>
        <a
          href="https://souldaykids.com/backoffice-soulday/dashboard/education/qr-access"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 self-start"
        >
          <QrCode className="w-4 h-4" /> Abrir Escáner QR
        </a>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Alumnos', value: loading ? '…' : students.length, icon: Baby, tone: 'bg-orange-50 text-orange-700' },
          { label: 'Matriculados en Aula', value: loading ? '…' : enrolledCount, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
          { label: 'Pendientes de Aula', value: loading ? '…' : pendingCount, icon: Users, tone: 'bg-amber-50 text-amber-700' },
          { label: 'Ingresos QR Hoy', value: loading ? '…' : checkInsToday, icon: QrCode, tone: 'bg-sky-50 text-sky-700' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-semibold text-slate-500">{k.label}</div>
                <div className="text-3xl font-extrabold text-slate-900 mt-1">{k.value}</div>
              </div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${k.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick actions + Today's QR movements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-3">
          <h2 className="font-extrabold text-slate-900">Accesos Rápidos</h2>
          <div className="space-y-2">
            {[
              { label: 'Directorio de Alumnos y CSV', href: '/admin/students', internal: true },
              { label: 'Control QR y Carnets de Puerta', href: 'https://souldaykids.com/backoffice-soulday/dashboard/education/qr-access', internal: false },
              { label: 'Matricular Alumnos Pendientes', href: 'https://souldaykids.com/backoffice-soulday/dashboard/enrollment/matriculate', internal: false },
              { label: 'Abrir App de Profesoras/Padres', href: 'https://educations.souldaykids.com', internal: false },
            ].map((a) =>
              a.internal ? (
                <Link
                  key={a.label}
                  href={a.href}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#fdfbf7] border border-[#ece5d9] hover:border-orange-300 text-sm font-bold text-slate-800 transition"
                >
                  <span>{a.label}</span>
                  <ArrowRight className="w-4 h-4 text-orange-500" />
                </Link>
              ) : (
                <a
                  key={a.label}
                  href={a.href}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#fdfbf7] border border-[#ece5d9] hover:border-orange-300 text-sm font-bold text-slate-800 transition"
                >
                  <span>{a.label}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </a>
              ),
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-3">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            Movimientos QR de Hoy ({qrLogs.length})
          </h2>
          {qrLogs.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              Aún no se han registrado ingresos o retiros por QR hoy.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
              {qrLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-xs font-bold mr-2 ${
                        log.action === 'CHECK_IN'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {log.action === 'CHECK_IN' ? 'INGRESO' : 'RETIRO'} {log.timeText}
                    </span>
                    <span className="font-bold text-slate-900">{log.studentName}</span>
                    <div className="text-xs text-slate-500">
                      {log.actorName} ({log.actorRelationship})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
