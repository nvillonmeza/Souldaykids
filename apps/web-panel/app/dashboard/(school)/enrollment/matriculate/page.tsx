'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
    CheckCircle2, Search, GraduationCap, Printer, Clock, 
    UserPlus, Users, ArrowRight, Trash2, AlertCircle, 
    Sparkles, RefreshCw, Baby, Check, ShieldCheck, Copy, Mail
} from 'lucide-react'

const DEFAULT_BASE_PASSWORD = 'Soulday2026!'
const APP_WEB_URL = 'https://educations.souldaykids.com'

export default function MatriculatePage() {
    const [students, setStudents] = useState<any[]>([])
    const [courses, setCourses] = useState<any[]>([])
    const [enrollments, setEnrollments] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    
    const [selectedStudent, setSelectedStudent] = useState<string>('')
    const [selectedCourse, setSelectedCourse] = useState<string>('')
    const [studentFilterTab, setStudentFilterTab] = useState<'PENDING' | 'ALL'>('PENDING')
    const [studentSearch, setStudentSearch] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [lastEnrolledAccess, setLastEnrolledAccess] = useState<{ studentName: string; emails: string[] } | null>(null)
    const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null)

    const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
        setToastMessage({ text, type })
        setTimeout(() => setToastMessage(null), 4000)
    }

    const extractGuardianEmails = (student: any): string[] => {
        const links = student?.studentGuardians || []
        const emails = links
            .map((sg: any) => sg?.guardian?.user?.email)
            .filter((e: any) => typeof e === 'string' && e.includes('@'))
        return Array.from(new Set(emails))
    }

    const handleCopyGuardianAccess = async (studentName: string, emails: string[], keyId: string) => {
        if (!emails.length) {
            return showToast('Este alumno no tiene correos de representantes registrados.', 'error')
        }
        const correosTexto = emails.map(e => `📧 ${e}`).join('\n')
        const message = `¡Hola! 👋\n\nYa quedó matriculado/a ${studentName} y el acceso a la App de SoulDay Kids está activo:\n🌐 Enlace: ${APP_WEB_URL}\n${correosTexto}\n🔑 Contraseña base: ${DEFAULT_BASE_PASSWORD}`
        try {
            await navigator.clipboard.writeText(message)
            setCopiedId(keyId)
            showToast('Accesos copiados para enviar por WhatsApp', 'success')
            setTimeout(() => setCopiedId(null), 2000)
        } catch {
            prompt('Copia este mensaje:', message)
        }
    }

    const fetchData = async () => {
        setFetching(true)
        try {
            const [stdRes, crsRes, enrRes] = await Promise.all([
                api.get('/students').catch(() => ({ data: [] })),
                api.get('/courses').catch(() => ({ data: [] })),
                api.get('/enrollments').catch(() => ({ data: [] }))
            ])
            setStudents(Array.isArray(stdRes.data) ? stdRes.data : [])
            setCourses(Array.isArray(crsRes.data) ? crsRes.data : [])
            setEnrollments(Array.isArray(enrRes.data) ? enrRes.data : [])
        } catch (e) {
            console.error("Error al cargar datos", e)
        } finally {
            setFetching(false)
        }
    }

    useEffect(() => { 
        fetchData() 
    }, [])

    // Mapa de inscripciones activas por ID de alumno
    const enrollmentByStudentId = useMemo(() => {
        const map = new Map<string, any>()
        for (const enr of enrollments) {
            if (enr.studentId) map.set(enr.studentId, enr)
            if (enr.student?.id) map.set(enr.student.id, enr)
        }
        return map
    }, [enrollments])

    // Alumnos pendientes (sin ninguna sala asignada)
    const pendingStudents = useMemo(() => {
        return students.filter(s => !enrollmentByStudentId.has(s.id))
    }, [students, enrollmentByStudentId])

    // Lista de alumnos filtrada según pestaña y buscador
    const displayedStudents = useMemo(() => {
        const source = studentFilterTab === 'PENDING' ? pendingStudents : students
        const q = studentSearch.trim().toLowerCase()
        if (!q) return source
        return source.filter(s => {
            const full = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase()
            const id = (s.identification || '').toLowerCase()
            return full.includes(q) || id.includes(q)
        })
    }, [studentFilterTab, pendingStudents, students, studentSearch])

    // Estudiante seleccionado actual
    const currentSelectedStudentObj = useMemo(() => {
        return students.find(s => s.id === selectedStudent) || null
    }, [students, selectedStudent])

    // Inscripción existente del estudiante seleccionado (si ya tiene una)
    const existingEnrollmentForSelected = useMemo(() => {
        if (!selectedStudent) return null
        return enrollmentByStudentId.get(selectedStudent) || null
    }, [selectedStudent, enrollmentByStudentId])

    // Conteo de alumnos por salón
    const studentCountByCourse = useMemo(() => {
        const counts: Record<string, number> = {}
        for (const enr of enrollments) {
            if (enr.courseId) {
                counts[enr.courseId] = (counts[enr.courseId] || 0) + 1
            }
        }
        return counts
    }, [enrollments])

    const handleEnroll = async () => {
        if (!selectedStudent || !selectedCourse) {
            return showToast("Selecciona el alumno y la sala de destino.", "error")
        }

        setLoading(true)
        try {
            if (existingEnrollmentForSelected) {
                if (existingEnrollmentForSelected.courseId === selectedCourse) {
                    showToast("El alumno ya está matriculado en este mismo salón.", "error")
                    setLoading(false)
                    return
                }

                const confirmed = window.confirm(
                    `El alumno ya está asignado a "${existingEnrollmentForSelected.course?.name || 'otra sala'}". ` +
                    `¿Deseas cambiarlo a la nueva sala seleccionada?`
                )
                if (!confirmed) {
                    setLoading(false)
                    return
                }

                // Desasignar de la sala anterior y reasignar a la nueva
                await api.delete(`/enrollments/${existingEnrollmentForSelected.id}`)
            }

            const res = await api.post('/enrollments', { studentId: selectedStudent, courseId: selectedCourse })
            const enrolledStudent = res.data?.student || currentSelectedStudentObj
            const enrolledEmails = extractGuardianEmails(enrolledStudent)
            const enrolledName = `${enrolledStudent?.firstName || ''} ${enrolledStudent?.lastName || ''}`.trim() || 'el alumno'
            setLastEnrolledAccess({ studentName: enrolledName, emails: enrolledEmails })
            showToast("¡Matriculación exitosa! Acceso de representantes activo.", "success")
            setSelectedStudent('')
            setSelectedCourse('')
            await fetchData()
        } catch (e: any) {
            const errorMsg = e.response?.data?.message || e.message || "Error al matricular"
            showToast(errorMsg, "error")
        } finally {
            setLoading(false)
        }
    }

    const handleRemoveEnrollment = async (enr: any) => {
        const studentName = `${enr.student?.firstName || ''} ${enr.student?.lastName || ''}`.trim() || 'el alumno'
        const confirmed = window.confirm(
            `¿Estás seguro de que deseas retirar la asignación de ${studentName} de la sala "${enr.course?.name || 'actual'}"?\n\nEl alumno volverá a estar pendiente de asignación.`
        )
        if (!confirmed) return

        setDeletingId(enr.id)
        try {
            await api.delete(`/enrollments/${enr.id}`)
            showToast(`Asignación de ${studentName} eliminada correctamente.`, "info")
            await fetchData()
        } catch (e: any) {
            const errorMsg = e.response?.data?.message || e.message || "Error al desasignar alumno"
            showToast(errorMsg, "error")
        } finally {
            setDeletingId(null)
        }
    }

    const filteredEnrollments = enrollments.filter(e => {
        const fullName = `${e.student?.firstName || ''} ${e.student?.lastName || ''}`.toLowerCase()
        const courseName = (e.course?.name || '').toLowerCase()
        const identification = (e.student?.identification || '').toLowerCase()
        const q = searchTerm.toLowerCase()
        return fullName.includes(q) || courseName.includes(q) || identification.includes(q)
    })

    return (
        <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
            {/* Toast Flotante */}
            {toastMessage && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl border text-xs font-black uppercase tracking-wider animate-in slide-in-from-top-3 ${
                    toastMessage.type === 'success' 
                        ? 'bg-emerald-950 text-emerald-200 border-emerald-800' 
                        : toastMessage.type === 'error'
                        ? 'bg-rose-950 text-rose-200 border-rose-800'
                        : 'bg-slate-900 text-sky-200 border-slate-700'
                }`}>
                    {toastMessage.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />}
                    {toastMessage.type === 'error' && <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />}
                    {toastMessage.type === 'info' && <RefreshCw className="h-4 w-4 text-sky-400 flex-shrink-0" />}
                    <span>{toastMessage.text}</span>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Matriculación y Asignación</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-50 text-emerald-600 border border-emerald-200">
                            {enrollments.length} Matriculados
                        </span>
                        {pendingStudents.length > 0 && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {pendingStudents.length} Pendiente{pendingStudents.length === 1 ? '' : 's'}
                            </span>
                        )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
                        Asigna párvulos registrados a sus salas correspondientes y gestiona el registro activo de la institución.
                    </p>
                </div>

                <Button 
                    onClick={fetchData} 
                    variant="outline" 
                    size="sm"
                    disabled={fetching}
                    className="rounded-xl border-slate-200 text-slate-600 hover:text-slate-900 font-bold text-xs h-9 self-start sm:self-auto"
                >
                    <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${fetching ? 'animate-spin' : ''}`} />
                    Actualizar
                </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Formulario de Matrícula */}
                <Card className="lg:col-span-5 rounded-3xl border border-slate-200/80 shadow-sm bg-white p-6 h-fit">
                    <CardHeader className="p-0 mb-6">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
                                <UserPlus className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-base font-black text-slate-900 uppercase tracking-wide">
                                    Nueva Asignación
                                </CardTitle>
                                <CardDescription className="text-xs text-slate-400">
                                    Vincula un alumno registrado a un salón de clases
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0 space-y-6">
                        {/* 1. SELECCIONAR ALUMNO (Directo, visual y 100% libre de fallos de select) */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    1. Seleccionar Alumno
                                </label>
                                <div className="flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
                                    <button
                                        type="button"
                                        onClick={() => setStudentFilterTab('PENDING')}
                                        className={`px-2.5 py-1 rounded-md transition-all ${
                                            studentFilterTab === 'PENDING'
                                                ? 'bg-white text-slate-900 shadow-sm font-black'
                                                : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                    >
                                        Pendientes ({pendingStudents.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setStudentFilterTab('ALL')}
                                        className={`px-2.5 py-1 rounded-md transition-all ${
                                            studentFilterTab === 'ALL'
                                                ? 'bg-white text-slate-900 shadow-sm font-black'
                                                : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                    >
                                        Todos ({students.length})
                                    </button>
                                </div>
                            </div>

                            {/* Campo de búsqueda en vivo */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre, apellido o cédula..."
                                    value={studentSearch}
                                    onChange={(e) => setStudentSearch(e.target.value)}
                                    className="w-full pl-8 pr-7 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium"
                                />
                                {studentSearch && (
                                    <button 
                                        type="button"
                                        onClick={() => setStudentSearch('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold px-1"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            {/* Lista de selección táctil e interactiva */}
                            <div className="border border-slate-200/80 rounded-2xl p-2 bg-slate-50/50 max-h-56 overflow-y-auto space-y-1.5">
                                {fetching ? (
                                    <div className="py-6 text-center text-xs font-bold text-slate-400 animate-pulse">
                                        Cargando lista de alumnos...
                                    </div>
                                ) : displayedStudents.length === 0 ? (
                                    <div className="py-6 text-center text-xs font-bold text-slate-400">
                                        {studentFilterTab === 'PENDING' 
                                            ? "🎉 ¡No hay alumnos pendientes por asignar!" 
                                            : "No se encontraron alumnos con ese criterio."}
                                    </div>
                                ) : (
                                    displayedStudents.map((s) => {
                                        const isSelected = selectedStudent === s.id
                                        const enr = enrollmentByStudentId.get(s.id)
                                        return (
                                            <div
                                                key={s.id}
                                                onClick={() => setSelectedStudent(s.id)}
                                                className={`p-2.5 rounded-xl cursor-pointer transition-all border flex items-center justify-between gap-2 ${
                                                    isSelected
                                                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                                                        : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <p className={`text-xs font-black truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                                                        {s.firstName} {s.lastName}
                                                    </p>
                                                    <p className={`text-[10px] font-mono ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                                                        C.I: {s.identification || 'Sin ID'}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                                    {enr ? (
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            {enr.course?.name || 'Asignado'}
                                                        </span>
                                                    ) : (
                                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                                            isSelected ? 'bg-amber-400 text-amber-950' : 'bg-amber-100 text-amber-800 border border-amber-300'
                                                        }`}>
                                                            Pendiente
                                                        </span>
                                                    )}
                                                    {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                                                </div>
                                            </div>
                                        )
                                    })
                                )}
                            </div>

                            {/* Detalle del Alumno Seleccionado */}
                            {currentSelectedStudentObj && (
                                <div className={`p-3 rounded-xl border text-xs ${
                                    existingEnrollmentForSelected 
                                        ? 'bg-amber-50 border-amber-200 text-amber-900' 
                                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                }`}>
                                    <div className="flex items-center justify-between">
                                        <div className="min-w-0">
                                            <p className="font-black text-xs truncate">
                                                Alumno: {currentSelectedStudentObj.firstName} {currentSelectedStudentObj.lastName}
                                            </p>
                                            <p className="text-[11px] opacity-80 mt-0.5">
                                                Cédula: {currentSelectedStudentObj.identification || 'Sin cédula'}
                                            </p>
                                        </div>
                                        {existingEnrollmentForSelected ? (
                                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-200 text-amber-900">
                                                En: {existingEnrollmentForSelected.course?.name || 'Salón'}
                                            </span>
                                        ) : (
                                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-200 text-emerald-900">
                                                Listo para Asignar
                                            </span>
                                        )}
                                    </div>
                                    {existingEnrollmentForSelected && (
                                        <p className="mt-1.5 text-[11px] text-amber-800 font-medium border-t border-amber-200/60 pt-1.5">
                                            * Al elegir otra sala abajo, se transferirá automáticamente de salón.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* 2. SALA / NIVEL DE DESTINO (Cuadrícula táctil directa) */}
                        <div className="space-y-2.5">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                2. Sala / Nivel de Destino
                            </label>
                            
                            <div className="grid grid-cols-2 gap-2">
                                {courses.map((c) => {
                                    const isSelected = selectedCourse === c.id
                                    const count = studentCountByCourse[c.id] || 0
                                    return (
                                        <div
                                            key={c.id}
                                            onClick={() => setSelectedCourse(c.id)}
                                            className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                                                isSelected
                                                    ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900 ring-offset-1'
                                                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className={`text-xs font-black truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                                                    {c.name}
                                                </p>
                                                {isSelected && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                                            </div>
                                            <p className={`text-[10px] mt-1 font-mono ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                                                {count} párvulo{count === 1 ? '' : 's'}
                                            </p>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Botón de Acción Principal */}
                        <div className="pt-2">
                            <Button 
                                onClick={handleEnroll} 
                                disabled={loading || !selectedStudent || !selectedCourse}
                                className="w-full h-12 bg-slate-900 text-white rounded-xl font-black uppercase tracking-wider text-xs hover:bg-slate-800 transition-all shadow-md disabled:opacity-40"
                            >
                                {loading 
                                    ? 'Asignando cupo...' 
                                    : existingEnrollmentForSelected 
                                    ? 'Confirmar Cambio de Salón' 
                                    : 'Confirmar Matrícula'}
                            </Button>
                            <p className="text-[10px] text-center text-slate-400 font-medium mt-3">
                                * Al matricular, el acceso a la App ({APP_WEB_URL}) queda activo con clave base <span className="font-mono font-bold text-slate-600">{DEFAULT_BASE_PASSWORD}</span>.
                            </p>

                            {lastEnrolledAccess && (
                                <div className="mt-4 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-black text-emerald-900">
                                            ✅ Acceso activo para {lastEnrolledAccess.studentName}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setLastEnrolledAccess(null)}
                                            className="text-emerald-700 hover:text-emerald-950 text-xs font-bold"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                    {lastEnrolledAccess.emails.length > 0 ? (
                                        <>
                                            <div className="text-[11px] text-emerald-800 font-mono space-y-0.5">
                                                {lastEnrolledAccess.emails.map(em => (
                                                    <div key={em}>📧 {em}</div>
                                                ))}
                                                <div>🔑 {DEFAULT_BASE_PASSWORD}</div>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => handleCopyGuardianAccess(lastEnrolledAccess.studentName, lastEnrolledAccess.emails, 'last-enrolled')}
                                                className="w-full h-9 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold mt-1"
                                            >
                                                {copiedId === 'last-enrolled' ? <Check className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                                                {copiedId === 'last-enrolled' ? '¡Copiado!' : 'Copiar accesos para WhatsApp'}
                                            </Button>
                                        </>
                                    ) : (
                                        <p className="text-[11px] text-emerald-800">No se registraron correos de representantes en la ficha.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Lista de Alumnos Matriculados */}
                <Card className="lg:col-span-7 rounded-3xl border border-slate-200/80 shadow-sm bg-white overflow-hidden flex flex-col">
                    <CardHeader className="p-5 pb-3 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-slate-500" />
                                <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-wider">
                                    Alumnos Asignados a Salas
                                </CardTitle>
                            </div>
                            <CardDescription className="text-xs text-slate-400 mt-0.5">
                                {enrollments.length} alumnos registrados con salón activo
                            </CardDescription>
                        </div>

                        <div className="relative w-full sm:w-56">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            <input
                                placeholder="Filtrar por alumno, cédula o sala..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                            />
                        </div>
                    </CardHeader>

                    <CardContent className="p-0 flex-1">
                        {fetching ? (
                            <div className="p-12 text-center text-slate-400 text-xs font-bold animate-pulse">
                                Cargando matrículas...
                            </div>
                        ) : filteredEnrollments.length === 0 ? (
                            <div className="p-12 text-center text-slate-400 text-xs font-bold">
                                {enrollments.length === 0 ? 'No hay matrículas registradas' : 'No hay resultados para la búsqueda'}
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
                                {filteredEnrollments.map((enr) => {
                                    const gEmails = extractGuardianEmails(enr.student)
                                    const sName = `${enr.student?.firstName || ''} ${enr.student?.lastName || ''}`.trim()
                                    return (
                                    <div key={enr.id} className="p-4 hover:bg-slate-50/60 transition-colors flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 font-black text-xs flex items-center justify-center flex-shrink-0">
                                                {(enr.student?.firstName?.[0] || 'A')}{(enr.student?.lastName?.[0] || '')}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-black text-slate-800 truncate">
                                                    {enr.student?.firstName} {enr.student?.lastName}
                                                </p>
                                                <div className="flex items-center flex-wrap gap-2 mt-0.5">
                                                    <span className="text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                                        {enr.course?.name || 'Sala Sin Nombre'}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 font-mono">
                                                        {enr.student?.identification || 'S/ID'}
                                                    </span>
                                                </div>
                                                {gEmails.length > 0 && (
                                                    <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5">
                                                        {gEmails.join(' · ')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 flex-shrink-0">
                                            {gEmails.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyGuardianAccess(sName, gEmails, enr.id)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                                                    title="Copiar accesos de padres para WhatsApp"
                                                >
                                                    {copiedId === enr.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                                    <span className="hidden sm:inline">{copiedId === enr.id ? 'Copiado' : 'Acceso'}</span>
                                                </button>
                                            )}
                                            <Link 
                                                href={`/dashboard/enrollment/print/${enr.studentId}`} 
                                                target="_blank" 
                                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                                                title="Imprimir Ficha de Matrícula"
                                            >
                                                <Printer className="h-3.5 w-3.5" />
                                                <span className="hidden sm:inline">Ficha</span>
                                            </Link>
                                            
                                            {/* Botón para desasignar sala */}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveEnrollment(enr)}
                                                disabled={deletingId === enr.id}
                                                className="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-40"
                                                title="Desasignar de esta sala"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>

                                            <span className="inline-flex items-center text-emerald-500" title="Matrícula Activa">
                                                <CheckCircle2 className="h-4 w-4" />
                                            </span>
                                        </div>
                                    </div>
                                    )
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
