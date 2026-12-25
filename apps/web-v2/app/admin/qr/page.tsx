'use client';

import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import {
  QrCode,
  ShieldCheck,
  Search,
  LogIn,
  LogOut,
  Printer,
  UserPlus,
  Trash2,
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Users,
} from 'lucide-react';

export default function QrGateV2Page() {
  const [tab, setTab] = useState<'gate' | 'badges'>('gate');
  const [students, setStudents] = useState<any[]>([]);
  const [todayLogs, setTodayLogs] = useState<any[]>([]);
  const [qrInput, setQrInput] = useState('');
  const [search, setSearch] = useState('');
  const [gateProfile, setGateProfile] = useState<any | null>(null);
  const [selectedAdultId, setSelectedAdultId] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [badgeModal, setBadgeModal] = useState<any | null>(null);
  const [pickupStudent, setPickupStudent] = useState<any | null>(null);
  const [pickupForm, setPickupForm] = useState({
    firstName: '',
    lastName: '',
    identification: '',
    relationship: 'ABUELO/A',
    phone: '',
    photoUrl: '',
  });

  const loadData = async () => {
    const [sRes, lRes] = await Promise.all([
      api.get('/students').catch(() => ({ data: [] })),
      api.get('/attendance/qr/today').catch(() => ({ data: [] })),
    ]);
    setStudents(Array.isArray(sRes.data) ? sRes.data : []);
    setTodayLogs(Array.isArray(lRes.data) ? lRes.data : []);
  };

  useEffect(() => {
    loadData();
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const startCamera = async () => {
    setMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        const Detector = (window as any).BarcodeDetector;
        if (!Detector) return;
        const detector = new Detector({ formats: ['qr_code'] });
        const tick = async () => {
          if (!streamRef.current || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes?.[0]?.rawValue) {
              stopCamera();
              setQrInput(codes[0].rawValue);
              verifyGate({ qrCode: codes[0].rawValue });
              return;
            }
          } catch {
            // ignore
          }
          if (streamRef.current) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 150);
    } catch {
      setMsg({
        type: 'error',
        text: 'No se pudo abrir la cámara. Usa un lector QR USB o selecciona el alumno.',
      });
    }
  };

  const verifyGate = async (payload: { qrCode?: string; studentId?: string }) => {
    setMsg(null);
    try {
      const res = await api.post('/attendance/qr/verify', payload);
      setGateProfile(res.data);
      setSelectedAdultId(res.data?.authorizedAdults?.[0]?.id || '');
      setNotes('');
    } catch (err: any) {
      setGateProfile(null);
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Código QR inválido.' });
    }
  };

  const recordCheck = async (action: 'CHECK_IN' | 'CHECK_OUT') => {
    if (!gateProfile) return;
    const adult = gateProfile.authorizedAdults.find((a: any) => a.id === selectedAdultId);
    if (!adult) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await api.post('/attendance/qr/check', {
        studentId: gateProfile.student.id,
        action,
        actorName: adult.fullName,
        actorRelationship: adult.relationship,
        actorIdentification: adult.identification,
        notes,
      });
      setMsg({
        type: 'success',
        text: `${action === 'CHECK_IN' ? 'Ingreso' : 'Retiro'} registrado (${res.data?.timeText}) por ${adult.fullName}. Alerta enviada a ${res.data?.notifiedGuardians || 0} representante(s).`,
      });
      setQrInput('');
      setNotes('');
      await loadData();
      await verifyGate({ studentId: gateProfile.student.id });
    } catch (err: any) {
      setMsg({ type: 'error', text: err?.response?.data?.message || 'Error al registrar movimiento.' });
    } finally {
      setBusy(false);
    }
  };

  const openBadge = async (studentId: string) => {
    try {
      const res = await api.get(`/attendance/qr/badge/${studentId}`);
      setBadgeModal(res.data);
    } catch {
      setMsg({ type: 'error', text: 'No se pudo generar el carnet QR.' });
    }
  };

  const addAuthorized = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupStudent) return;
    setBusy(true);
    try {
      await api.post(`/students/${pickupStudent.id}/safety/pickups`, pickupForm);
      setPickupForm({ firstName: '', lastName: '', identification: '', relationship: 'ABUELO/A', phone: '', photoUrl: '' });
      const sid = pickupStudent.id;
      setPickupStudent(null);
      setMsg({ type: 'success', text: 'Persona autorizada guardada.' });
      if (gateProfile?.student?.id === sid) await verifyGate({ studentId: sid });
      if (badgeModal?.student?.id === sid) await openBadge(sid);
    } catch {
      setMsg({ type: 'error', text: 'Error al agregar persona autorizada.' });
    } finally {
      setBusy(false);
    }
  };

  const filtered = students.filter((s) =>
    `${s.firstName} ${s.lastName} ${s.identification || ''}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <QrCode className="w-6 h-6 text-orange-500" />
            Control QR de Puerta
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Verificación fotográfica de adultos autorizados, carnets imprimibles y alertas instantáneas.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-[#ece5d9] p-1 self-start">
          <button
            onClick={() => setTab('gate')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === 'gate' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Escáner Puerta
          </button>
          <button
            onClick={() => setTab('badges')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === 'badges' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Carnets QR
          </button>
        </div>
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
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="flex-1">{msg.text}</span>
          <button onClick={() => setMsg(null)}>
            <X className="w-4 h-4 opacity-60" />
          </button>
        </div>
      )}

      {tab === 'gate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-orange-500" />
              Escanear o Buscar Alumno
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (qrInput.trim()) verifyGate({ qrCode: qrInput.trim() });
              }}
              className="flex gap-2"
            >
              <input
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="SOULDAY-QR:..."
                className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold"
              >
                Validar
              </button>
            </form>

            <button
              type="button"
              onClick={cameraOpen ? stopCamera : startCamera}
              className="w-full py-2.5 px-4 rounded-xl border border-[#ece5d9] bg-[#fdfbf7] text-slate-700 text-sm font-bold inline-flex items-center justify-center gap-2 hover:border-orange-300"
            >
              <Camera className="w-4 h-4 text-orange-500" />
              {cameraOpen ? 'Cerrar cámara' : 'Usar cámara para escanear'}
            </button>

            {cameraOpen && (
              <div className="rounded-xl overflow-hidden bg-black aspect-video">
                <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar alumno..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-100">
                {filtered.slice(0, 12).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => verifyGate({ studentId: s.id })}
                    className="w-full text-left px-3 py-2.5 hover:bg-orange-50 flex items-center justify-between text-sm"
                  >
                    <span className="font-semibold text-slate-800">
                      {s.firstName} {s.lastName}
                    </span>
                    <span className="text-xs text-slate-400">
                      {s.enrollments?.[0]?.course?.name || 'Pendiente'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {gateProfile ? (
              <div className="bg-white rounded-2xl border-2 border-orange-300 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verificado
                    </span>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                      {gateProfile.student.fullName}
                    </h3>
                    <p className="text-xs text-slate-500">{gateProfile.student.courseName}</p>
                  </div>
                  <button
                    onClick={() => setPickupStudent(gateProfile.student)}
                    className="px-3 py-2 rounded-xl border border-[#ece5d9] text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 hover:bg-[#fdfbf7]"
                  >
                    <UserPlus className="w-4 h-4 text-orange-500" /> + Autorizado
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(gateProfile.authorizedAdults || []).map((a: any) => (
                    <div
                      key={a.id}
                      onClick={() => setSelectedAdultId(a.id)}
                      className={`cursor-pointer p-3 rounded-xl border-2 flex items-center gap-3 transition ${
                        selectedAdultId === a.id
                          ? 'border-orange-500 bg-orange-50/60'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {a.photoUrl ? (
                        <img
                          src={a.photoUrl}
                          alt={a.fullName}
                          className="w-11 h-11 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center shrink-0">
                          {a.fullName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{a.fullName}</div>
                        <div className="text-xs font-semibold text-orange-700">{a.relationship}</div>
                        <div className="text-[11px] text-slate-500 truncate">C.I. {a.identification}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observación opcional..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    disabled={busy || !selectedAdultId}
                    onClick={() => recordCheck('CHECK_IN')}
                    className="py-3 px-4 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" /> Registrar Ingreso
                  </button>
                  <button
                    disabled={busy || !selectedAdultId}
                    onClick={() => recordCheck('CHECK_OUT')}
                    className="py-3 px-4 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 disabled:opacity-50 inline-flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Registrar Retiro
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-[#d9cfc0] p-10 text-center text-slate-500">
                <QrCode className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-700">Escanea un carnet o elige un alumno</p>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-orange-500" />
                Movimientos de Hoy ({todayLogs.length})
              </h3>
              {todayLogs.length === 0 ? (
                <p className="text-xs text-slate-400">Sin movimientos hoy.</p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {todayLogs.map((l) => (
                    <div key={l.id} className="py-2 text-xs flex justify-between gap-2">
                      <div>
                        <span
                          className={`px-2 py-0.5 rounded font-bold mr-2 ${
                            l.action === 'CHECK_IN'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {l.action === 'CHECK_IN' ? 'INGRESO' : 'RETIRO'} {l.timeText}
                        </span>
                        <strong className="text-slate-900">{l.studentName}</strong>
                        <span className="text-slate-500"> · {l.actorName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#ece5d9] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-orange-500" />
              Carnets QR Imprimibles
            </h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar alumno..."
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm w-64"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl bg-[#fdfbf7] border border-[#ece5d9] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {s.firstName} {s.lastName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {s.enrollments?.[0]?.course?.name || 'Pendiente'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openBadge(s.id)}
                    className="flex-1 py-2 px-3 rounded-lg bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" /> Ver Carnet
                  </button>
                  <button
                    onClick={() => setPickupStudent({ id: s.id, fullName: `${s.firstName} ${s.lastName}` })}
                    className="py-2 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700"
                  >
                    + Autorizado
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {badgeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="border-2 border-slate-900 rounded-2xl p-5 text-center space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
                SoulDay Kids · Carnet Autorizado
              </div>
              <div className="text-xl font-extrabold text-slate-900">{badgeModal.student.fullName}</div>
              <div className="text-xs text-slate-500">{badgeModal.student.courseName}</div>
              {badgeModal.qrDataUrl && (
                <img src={badgeModal.qrDataUrl} alt="QR" className="w-48 h-48 mx-auto rounded-xl" />
              )}
              <div className="text-[11px] font-mono text-slate-400">{badgeModal.qrPayload}</div>
            </div>
            <div className="flex gap-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" /> Imprimir
              </button>
              <button
                onClick={() => setBadgeModal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {pickupStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={addAuthorized}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">Nueva Persona Autorizada</h3>
              <button type="button" onClick={() => setPickupStudent(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Para: <strong>{pickupStudent.fullName}</strong></p>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Nombres" value={pickupForm.firstName} onChange={(e) => setPickupForm({ ...pickupForm, firstName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input required placeholder="Apellidos" value={pickupForm.lastName} onChange={(e) => setPickupForm({ ...pickupForm, lastName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Cédula" value={pickupForm.identification} onChange={(e) => setPickupForm({ ...pickupForm, identification: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input required placeholder="Teléfono" value={pickupForm.phone} onChange={(e) => setPickupForm({ ...pickupForm, phone: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <input required placeholder="Parentesco" value={pickupForm.relationship} onChange={(e) => setPickupForm({ ...pickupForm, relationship: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const r = new FileReader();
                r.onload = () => typeof r.result === 'string' && setPickupForm((p) => ({ ...p, photoUrl: r.result as string }));
                r.readAsDataURL(f);
              }}
              className="w-full text-xs text-slate-600"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600"
            >
              {busy ? 'Guardando...' : 'Guardar Autorizado'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
