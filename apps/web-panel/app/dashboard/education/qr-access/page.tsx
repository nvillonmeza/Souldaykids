'use client'

import { useEffect, useRef, useState } from 'react'
import api from '@/lib/api'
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
} from 'lucide-react'

interface AuthorizedAdult {
  id: string
  source: 'GUARDIAN' | 'AUTHORIZED_PICKUP'
  fullName: string
  relationship: string
  identification: string
  phone: string
  photoUrl: string | null
  email?: string | null
}

interface GateProfile {
  qrPayload: string
  qrDataUrl?: string
  student: {
    id: string
    firstName: string
    lastName: string
    fullName: string
    identification?: string | null
    photoUrl?: string | null
    courseName: string
  }
  todayAttendance?: {
    status: string
    arrivedAt?: string | null
    notes?: string | null
  } | null
  authorizedAdults: AuthorizedAdult[]
}

export default function QrAccessPage() {
  const [activeTab, setActiveTab] = useState<'gate' | 'badges'>('gate')
  const [students, setStudents] = useState<any[]>([])
  const [todayLogs, setTodayLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Gate verification state
  const [qrInput, setQrInput] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [gateProfile, setGateProfile] = useState<GateProfile | null>(null)
  const [selectedAdultId, setSelectedAdultId] = useState<string>('')
  const [checkNotes, setCheckNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Camera scanner state
  const [cameraOpen, setCameraOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Badge modal state
  const [badgeModal, setBadgeModal] = useState<GateProfile | null>(null)
  const [badgeSearch, setBadgeSearch] = useState('')

  // Add Authorized Pickup modal state
  const [pickupModalStudent, setPickupModalStudent] = useState<any | null>(null)
  const [pickupForm, setPickupForm] = useState({
    firstName: '',
    lastName: '',
    identification: '',
    relationship: 'ABUELO/A',
    phone: '',
    photoUrl: '',
  })

  const loadInitialData = async () => {
    setLoading(true)
    try {
      const [studentsRes, logsRes] = await Promise.all([
        api.get('/students'),
        api.get('/attendance/qr/today').catch(() => ({ data: [] })),
      ])
      setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : [])
      setTodayLogs(Array.isArray(logsRes.data) ? logsRes.data : [])
    } catch (err) {
      console.error('Error cargando datos de Control QR:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInitialData()
    return () => stopCamera()
  }, [])

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setCameraOpen(false)
  }

  const startCamera = async () => {
    setFeedback(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setCameraOpen(true)
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
        startBarcodeLoop()
      }, 150)
    } catch {
      setFeedback({
        type: 'error',
        text: 'No se pudo acceder a la cámara. Puedes usar un lector QR USB o buscar al alumno por nombre.',
      })
    }
  }

  const startBarcodeLoop = () => {
    const Detector = (window as any).BarcodeDetector
    if (!Detector) return
    const detector = new Detector({ formats: ['qr_code'] })
    const tick = async () => {
      if (!streamRef.current || !videoRef.current) return
      try {
        const codes = await detector.detect(videoRef.current)
        if (codes && codes.length > 0 && codes[0].rawValue) {
          const val = codes[0].rawValue
          stopCamera()
          setQrInput(val)
          handleVerify({ qrCode: val })
          return
        }
      } catch {
        // ignore frame error
      }
      if (streamRef.current) {
        requestAnimationFrame(tick)
      }
    }
    requestAnimationFrame(tick)
  }

  const handleVerify = async (payload: { qrCode?: string; studentId?: string }) => {
    setFeedback(null)
    try {
      const res = await api.post('/attendance/qr/verify', payload)
      const data: GateProfile = res.data
      setGateProfile(data)
      setSelectedAdultId(data.authorizedAdults?.[0]?.id || '')
      setCheckNotes('')
    } catch (err: any) {
      setGateProfile(null)
      setFeedback({
        type: 'error',
        text: err?.response?.data?.message || 'Código QR inválido o no verificado.',
      })
    }
  }

  const handleRecordCheck = async (action: 'CHECK_IN' | 'CHECK_OUT') => {
    if (!gateProfile) return
    const adult = gateProfile.authorizedAdults.find((a) => a.id === selectedAdultId)
    if (!adult) {
      setFeedback({
        type: 'error',
        text: 'Selecciona qué persona autorizada realiza la entrega o retiro.',
      })
      return
    }
    setSubmitting(true)
    setFeedback(null)
    try {
      const res = await api.post('/attendance/qr/check', {
        studentId: gateProfile.student.id,
        action,
        actorName: adult.fullName,
        actorRelationship: adult.relationship,
        actorIdentification: adult.identification,
        notes: checkNotes,
      })
      const notified = res.data?.notifiedGuardians || 0
      setFeedback({
        type: 'success',
        text: `${action === 'CHECK_IN' ? 'Ingreso' : 'Retiro'} registrado (${res.data?.timeText}) para ${gateProfile.student.fullName} por ${adult.fullName}. Alerta enviada a ${notified} representante(s).`,
      })
      setQrInput('')
      setCheckNotes('')
      // Refresh today's logs and student gate status
      const [logsRes, verifyRes] = await Promise.all([
        api.get('/attendance/qr/today').catch(() => ({ data: [] })),
        api.post('/attendance/qr/verify', { studentId: gateProfile.student.id }).catch(() => null),
      ])
      setTodayLogs(Array.isArray(logsRes.data) ? logsRes.data : [])
      if (verifyRes?.data) setGateProfile(verifyRes.data)
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.response?.data?.message || 'Error al registrar el movimiento.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openBadgeModal = async (studentId: string) => {
    try {
      const res = await api.get(`/attendance/qr/badge/${studentId}`)
      setBadgeModal(res.data)
    } catch {
      setFeedback({ type: 'error', text: 'No se pudo generar el carnet QR del alumno.' })
    }
  }

  const handlePickupPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPickupForm((prev) => ({ ...prev, photoUrl: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleAddAuthorizedPickup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pickupModalStudent) return
    setSubmitting(true)
    try {
      await api.post(`/students/${pickupModalStudent.id}/safety/pickups`, pickupForm)
      setPickupForm({
        firstName: '',
        lastName: '',
        identification: '',
        relationship: 'ABUELO/A',
        phone: '',
        photoUrl: '',
      })
      setPickupModalStudent(null)
      setFeedback({ type: 'success', text: 'Persona autorizada agregada correctamente.' })
      if (gateProfile && gateProfile.student.id === pickupModalStudent.id) {
        await handleVerify({ studentId: gateProfile.student.id })
      }
      if (badgeModal && badgeModal.student.id === pickupModalStudent.id) {
        await openBadgeModal(badgeModal.student.id)
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.response?.data?.message || 'Error al agregar persona autorizada.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteAuthorizedPickup = async (studentId: string, pickupId: string) => {
    if (!confirm('¿Desactivar a esta persona autorizada?')) return
    try {
      await api.delete(`/students/${studentId}/safety/pickups/${pickupId}`)
      if (gateProfile && gateProfile.student.id === studentId) {
        await handleVerify({ studentId })
      }
      if (badgeModal && badgeModal.student.id === studentId) {
        await openBadgeModal(studentId)
      }
    } catch {
      setFeedback({ type: 'error', text: 'No se pudo desactivar la persona autorizada.' })
    }
  }

  const filteredGateStudents = students.filter((s) =>
    `${s.firstName} ${s.lastName} ${s.identification || ''}`
      .toLowerCase()
      .includes(studentSearch.toLowerCase()),
  )

  const filteredBadgeStudents = students.filter((s) =>
    `${s.firstName} ${s.lastName} ${s.identification || ''}`
      .toLowerCase()
      .includes(badgeSearch.toLowerCase()),
  )

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <QrCode className="w-7 h-7 text-blue-600" />
            Control QR de Ingreso y Retiro
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verifica la identidad de personas autorizadas en puerta y envía alertas automáticas a los padres.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
          <button
            onClick={() => setActiveTab('gate')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === 'gate'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Escáner en Puerta
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === 'badges'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Carnets QR y Autorizados
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          )}
          <span className="flex-1">{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-current opacity-60 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeTab === 'gate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Scanner / Quick search */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                Validar Carnet QR
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (qrInput.trim()) handleVerify({ qrCode: qrInput.trim() })
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="Escanea o pega código SOULDAY-QR:..."
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
                >
                  Validar
                </button>
              </form>

              <button
                type="button"
                onClick={cameraOpen ? stopCamera : startCamera}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                <Camera className="w-4 h-4" />
                {cameraOpen ? 'Cerrar cámara' : 'Escanear QR con cámara'}
              </button>

              {cameraOpen && (
                <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                  <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                  <div className="absolute inset-0 border-2 border-blue-400/70 m-8 rounded-lg pointer-events-none" />
                </div>
              )}

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  O buscar alumno manualmente
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Buscar por nombre o cédula..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-xl">
                  {loading ? (
                    <div className="p-3 text-xs text-slate-400">Cargando alumnos...</div>
                  ) : filteredGateStudents.length === 0 ? (
                    <div className="p-3 text-xs text-slate-400">Sin resultados</div>
                  ) : (
                    filteredGateStudents.slice(0, 12).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleVerify({ studentId: s.id })}
                        className="w-full text-left px-3 py-2.5 hover:bg-blue-50 transition flex items-center justify-between"
                      >
                        <span className="text-sm font-medium text-slate-800">
                          {s.firstName} {s.lastName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {s.enrollments?.[0]?.course?.name || 'Sin aula'}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Verified Student & Authorized Pickups */}
          <div className="lg:col-span-7 space-y-4">
            {gateProfile ? (
              <div className="bg-white rounded-2xl border-2 border-blue-200 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {gateProfile.student.photoUrl ? (
                      <img
                        src={gateProfile.student.photoUrl}
                        alt={gateProfile.student.fullName}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 font-bold text-xl flex items-center justify-center">
                        {gateProfile.student.firstName?.[0]}
                        {gateProfile.student.lastName?.[0]}
                      </div>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        <ShieldCheck className="w-3.5 h-3.5" /> Carnet Verificado
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 mt-1">
                        {gateProfile.student.fullName}
                      </h3>
                      <p className="text-sm text-slate-500">{gateProfile.student.courseName}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPickupModalStudent({
                        id: gateProfile.student.id,
                        fullName: gateProfile.student.fullName,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <UserPlus className="w-4 h-4" /> + Autorizado
                  </button>
                </div>

                {gateProfile.todayAttendance?.arrivedAt && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong>Estado hoy:</strong> Ingreso registrado a las{' '}
                    <span className="font-semibold">{gateProfile.todayAttendance.arrivedAt}</span>
                    {gateProfile.todayAttendance.notes && (
                      <div className="mt-1 text-slate-500">{gateProfile.todayAttendance.notes}</div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Selecciona la persona autorizada en puerta
                  </label>
                  {gateProfile.authorizedAdults.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
                      Este alumno aún no tiene personas autorizadas registradas. Agrega una con el botón &quot;+ Autorizado&quot;.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {gateProfile.authorizedAdults.map((adult) => {
                        const selected = selectedAdultId === adult.id
                        return (
                          <div
                            key={adult.id}
                            onClick={() => setSelectedAdultId(adult.id)}
                            className={`cursor-pointer p-3 rounded-xl border-2 transition flex items-center gap-3 ${
                              selected
                                ? 'border-blue-600 bg-blue-50/70'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            {adult.photoUrl ? (
                              <img
                                src={adult.photoUrl}
                                alt={adult.fullName}
                                className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 font-semibold flex items-center justify-center shrink-0">
                                {adult.fullName.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-slate-900 truncate">
                                {adult.fullName}
                              </div>
                              <div className="text-xs text-blue-700 font-medium">
                                {adult.relationship}
                              </div>
                              <div className="text-xs text-slate-500 truncate">
                                C.I. {adult.identification} · {adult.phone}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    value={checkNotes}
                    onChange={(e) => setCheckNotes(e.target.value)}
                    placeholder="Observación opcional (ej. trae medicina, retira antes)..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting || !selectedAdultId}
                    onClick={() => handleRecordCheck('CHECK_IN')}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <LogIn className="w-5 h-5" />
                    Registrar Ingreso (Check-In)
                  </button>
                  <button
                    type="button"
                    disabled={submitting || !selectedAdultId}
                    onClick={() => handleRecordCheck('CHECK_OUT')}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                  >
                    <LogOut className="w-5 h-5" />
                    Registrar Retiro (Check-Out)
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
                <QrCode className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="font-medium text-slate-700">Escanea un carnet QR o selecciona un alumno</p>
                <p className="text-xs mt-1">
                  Aquí verás las personas autorizadas con foto y cédula antes de autorizar el ingreso o retiro.
                </p>
              </div>
            )}

            {/* Today's live log */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-slate-500" />
                Movimientos de Hoy ({todayLogs.length})
              </h3>
              {todayLogs.length === 0 ? (
                <p className="text-sm text-slate-400">Aún no hay ingresos o retiros QR registrados hoy.</p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {todayLogs.map((log) => (
                    <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold mr-2 ${
                            log.action === 'CHECK_IN'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {log.action === 'CHECK_IN' ? 'INGRESO' : 'RETIRO'} {log.timeText}
                        </span>
                        <span className="font-semibold text-slate-900">{log.studentName}</span>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Por: {log.actorName} ({log.actorRelationship}) · Verificado por {log.verifiedByName}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Printable Badges & Authorized Pickups */
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Carnets QR de Alumnos ({filteredBadgeStudents.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={badgeSearch}
                onChange={(e) => setBadgeSearch(e.target.value)}
                placeholder="Filtrar alumno..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBadgeStudents.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-slate-900">
                    {s.firstName} {s.lastName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {s.enrollments?.[0]?.course?.name || 'Sin aula asignada'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openBadgeModal(s.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    <QrCode className="w-4 h-4" /> Carnet QR
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPickupModalStudent({
                        id: s.id,
                        fullName: `${s.firstName} ${s.lastName}`.trim(),
                      })
                    }
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                  >
                    <UserPlus className="w-4 h-4" /> Autorizado
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable QR Badge Modal */}
      {badgeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between print:hidden">
              <h3 className="font-bold text-slate-900">Carnet QR de Seguridad</h3>
              <button onClick={() => setBadgeModal(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border-2 border-slate-900 rounded-2xl p-5 text-center space-y-3">
              <div className="text-xs font-bold uppercase tracking-widest text-blue-700">
                SoulDay Kids · Pase Autorizado
              </div>
              <div className="text-xl font-bold text-slate-900">{badgeModal.student.fullName}</div>
              <div className="text-xs text-slate-500">{badgeModal.student.courseName}</div>
              {badgeModal.qrDataUrl && (
                <img
                  src={badgeModal.qrDataUrl}
                  alt="QR Carnet"
                  className="w-52 h-52 mx-auto rounded-xl border border-slate-200"
                />
              )}
              <div className="text-[11px] font-mono text-slate-400 break-all">
                {badgeModal.qrPayload}
              </div>
            </div>

            <div className="space-y-2 print:hidden">
              <div className="text-xs font-semibold uppercase text-slate-500">
                Personas Autorizadas ({badgeModal.authorizedAdults.length})
              </div>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
                {badgeModal.authorizedAdults.map((a) => (
                  <div key={a.id} className="p-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-800">{a.fullName}</div>
                      <div className="text-slate-500">
                        {a.relationship} · C.I. {a.identification}
                      </div>
                    </div>
                    {a.source === 'AUTHORIZED_PICKUP' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteAuthorizedPickup(badgeModal.student.id, a.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Desactivar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                <Printer className="w-4 h-4" /> Imprimir Carnet
              </button>
              <button
                type="button"
                onClick={() => setBadgeModal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Authorized Pickup Modal */}
      {pickupModalStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                Agregar Persona Autorizada
              </h3>
              <button
                onClick={() => setPickupModalStudent(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Para: <strong className="text-slate-800">{pickupModalStudent.fullName}</strong>
            </p>
            <form onSubmit={handleAddAuthorizedPickup} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Nombres"
                  value={pickupForm.firstName}
                  onChange={(e) => setPickupForm({ ...pickupForm, firstName: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  required
                  placeholder="Apellidos"
                  value={pickupForm.lastName}
                  onChange={(e) => setPickupForm({ ...pickupForm, lastName: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Cédula"
                  value={pickupForm.identification}
                  onChange={(e) => setPickupForm({ ...pickupForm, identification: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  required
                  placeholder="Teléfono"
                  value={pickupForm.phone}
                  onChange={(e) => setPickupForm({ ...pickupForm, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <input
                required
                placeholder="Parentesco (ej. ABUELA, TÍA, CHOFER)"
                value={pickupForm.relationship}
                onChange={(e) => setPickupForm({ ...pickupForm, relationship: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Foto de verificación (opcional, se optimiza a WebP)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePickupPhotoChange}
                  className="w-full text-xs text-slate-600"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? 'Guardando...' : 'Guardar Autorizado'}
                </button>
                <button
                  type="button"
                  onClick={() => setPickupModalStudent(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
