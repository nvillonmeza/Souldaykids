'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
    Baby,
    UserPlus,
    Shield,
    Utensils,
    Heart,
    LayoutGrid,
    Folder,
    Settings,
    Copy,
    Check,
    ArrowRight,
    Clock,
    CheckCircle2,
    ExternalLink
} from 'lucide-react'

const PUBLIC_FORM_URL = 'https://souldaykids.com/form'
const APP_WEB_URL = 'https://educations.souldaykids.com'

export default function DashboardHome() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [students, setStudents] = useState<any[]>([])
    const [enrollments, setEnrollments] = useState<any[]>([])
    const [courses, setCourses] = useState<any[]>([])
    const [accounts, setAccounts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [copiedForm, setCopiedForm] = useState(false)

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        const token = localStorage.getItem('token')
        if (!storedUser || !token) {
            localStorage.removeItem('user')
            localStorage.removeItem('token')
            router.replace('/login')
            return
        }
        setUser(JSON.parse(storedUser))

        const loadOverview = async () => {
            setLoading(true)
            try {
                const [stdRes, enrRes, crsRes, stfRes] = await Promise.all([
                    api.get('/students').catch(() => ({ data: [] })),
                    api.get('/enrollments').catch(() => ({ data: [] })),
                    api.get('/courses').catch(() => ({ data: [] })),
                    api.get('/staff?all=true').catch(() => ({ data: [] })),
                ])
                setStudents(Array.isArray(stdRes.data) ? stdRes.data : [])
                setEnrollments(Array.isArray(enrRes.data) ? enrRes.data : [])
                setCourses(Array.isArray(crsRes.data) ? crsRes.data : [])
                setAccounts(Array.isArray(stfRes.data) ? stfRes.data : [])
            } finally {
                setLoading(false)
            }
        }
        loadOverview()
    }, [router])

    const pendingCount = useMemo(() => {
        const enrolledIds = new Set(enrollments.map((e) => e.studentId || e.student?.id))
        return students.filter((s) => !enrolledIds.has(s.id)).length
    }, [students, enrollments])

    const parentAccountsCount = useMemo(() => {
        return accounts.filter((a) => a.role === 'GUARDIAN' && a.user?.email?.includes('@')).length
    }, [accounts])

    const handleCopyFormLink = async () => {
        try {
            await navigator.clipboard.writeText(PUBLIC_FORM_URL)
            setCopiedForm(true)
            setTimeout(() => setCopiedForm(false), 2000)
        } catch {
            prompt('Enlace del formulario:', PUBLIC_FORM_URL)
        }
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] font-bold text-slate-400 animate-pulse">
                Cargando panel...
            </div>
        )
    }

    const role = (user.role || '').toUpperCase()
    const isAdmin = role === 'ADMIN' || role === 'OWNER' || role === 'ADMINISTRATOR'

    const quickActions = [
        {
            title: 'Alumnos y Excel',
            desc: 'Directorio completo, fichas y exportación CSV/Excel.',
            href: '/dashboard/education/students',
            icon: Baby,
            color: 'bg-sky-500',
            show: true,
        },
        {
            title: 'Matricular Alumnos',
            desc: pendingCount > 0 ? `${pendingCount} alumno(s) pendiente(s) por asignar sala.` : 'Todos los alumnos tienen sala asignada.',
            href: '/dashboard/enrollment/matriculate',
            icon: UserPlus,
            color: pendingCount > 0 ? 'bg-amber-500' : 'bg-emerald-600',
            show: isAdmin,
        },
        {
            title: 'Accesos Padres y Tías',
            desc: 'Copiar accesos para WhatsApp o cambiar contraseñas.',
            href: '/dashboard/intranet/users',
            icon: Shield,
            color: 'bg-slate-900',
            show: isAdmin,
        },
        {
            title: 'Bitácora Diaria',
            desc: 'Reportes diarios, alimentación, fotos y novedades.',
            href: '/dashboard/preschool/daily-logs',
            icon: Utensils,
            color: 'bg-indigo-500',
            show: true,
        },
        {
            title: 'Salud y Alergias',
            desc: 'Fichas médicas, tipo de sangre y cuidados especiales.',
            href: '/dashboard/medical',
            icon: Heart,
            color: 'bg-pink-500',
            show: true,
        },
        {
            title: 'Archivos Cloud',
            desc: 'Documentos y recursos compartidos de la guardería.',
            href: '/dashboard/intranet/cloud',
            icon: Folder,
            color: 'bg-orange-500',
            show: true,
        },
    ].filter((a) => a.show)

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* Welcome Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                        Hola, {user.fullName?.split(' ')[0] || 'Equipo'} 👋
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                        Resumen operativo de SoulDay Kids. Usa el menú lateral para moverte directo a cualquier sección.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyFormLink}
                        className="rounded-xl border-slate-200 bg-white text-xs font-bold h-9"
                    >
                        {copiedForm ? <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                        {copiedForm ? 'Enlace /form copiado' : 'Copiar Formulario /form'}
                    </Button>
                    <a
                        href={APP_WEB_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
                    >
                        App Web <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>
            </div>

            {/* Live KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/dashboard/education/students">
                    <Card className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-md transition-all">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Alumnos</p>
                        <p className="text-3xl font-black text-slate-900 mt-1">{loading ? '—' : students.length}</p>
                        <p className="text-[11px] text-slate-500 mt-1">Registrados activos</p>
                    </Card>
                </Link>

                <Link href="/dashboard/enrollment/matriculate">
                    <Card className={`p-5 rounded-2xl border transition-all hover:shadow-md ${
                        pendingCount > 0
                            ? 'border-amber-300 bg-amber-50/70'
                            : 'border-emerald-200 bg-emerald-50/50'
                    }`}>
                        <p className={`text-[11px] font-bold uppercase tracking-wider ${pendingCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                            Por Matricular
                        </p>
                        <p className={`text-3xl font-black mt-1 ${pendingCount > 0 ? 'text-amber-900' : 'text-emerald-700'}`}>
                            {loading ? '—' : pendingCount}
                        </p>
                        <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold ${pendingCount > 0 ? 'text-amber-800' : 'text-emerald-700'}`}>
                            {pendingCount > 0 ? <><Clock className="h-3 w-3" /> Asignar sala</> : <><CheckCircle2 className="h-3 w-3" /> Todo al día</>}
                        </p>
                    </Card>
                </Link>

                <Link href="/dashboard/academic/courses">
                    <Card className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-md transition-all">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Salas</p>
                        <p className="text-3xl font-black text-sky-600 mt-1">{loading ? '—' : courses.length}</p>
                        <p className="text-[11px] text-slate-500 mt-1">Grupos configurados</p>
                    </Card>
                </Link>

                <Link href="/dashboard/intranet/users">
                    <Card className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-md transition-all">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Padres App Web</p>
                        <p className="text-3xl font-black text-slate-900 mt-1">{loading ? '—' : parentAccountsCount}</p>
                        <p className="text-[11px] text-slate-500 mt-1">Clave base: <span className="font-mono font-bold text-emerald-600">Soulday2026!</span></p>
                    </Card>
                </Link>
            </div>

            {/* Quick Actions Grid */}
            <div>
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4">
                    Accesos Directos
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quickActions.map((action) => {
                        const Icon = action.icon
                        return (
                            <Link
                                key={action.href}
                                href={action.href}
                                className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-slate-300 transition-all flex items-start gap-4"
                            >
                                <div className={`h-11 w-11 rounded-xl ${action.color} text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="font-black text-slate-900 text-sm group-hover:text-sky-600 transition-colors">
                                            {action.title}
                                        </h3>
                                        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0" />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                        {action.desc}
                                    </p>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
