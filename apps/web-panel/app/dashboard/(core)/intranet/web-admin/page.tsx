'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { 
    LayoutGrid, 
    MessageSquare, 
    Calendar, 
    BookOpen, 
    Users, 
    ImageIcon, 
    ArrowRight, 
    TrendingUp, 
    Clock,
    CheckCircle2,
    MousePointer2,
    Eye
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import api from '@/lib/api'

export default function WebAdminPage() {
    const [stats, setStats] = useState<any>({
        messages: 0,
        appointments: 0,
        testimonials: 0,
        programs: 0
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchCmsStats = async () => {
            try {
                const [msgs, apps, tests, progs] = await Promise.all([
                    fetch('/api-backoffice/web-admin/contact').then(res => res.json()),
                    fetch('/api-backoffice/web-admin/appointments').then(res => res.json()),
                    fetch('/api/testimonials?limit=1').then(res => res.json()),
                    fetch('/api/programs?limit=1').then(res => res.json())
                ])

                setStats({
                    messages: Array.isArray(msgs) ? msgs.length : (msgs.totalDocs || 0),
                    appointments: Array.isArray(apps) ? apps.length : (apps.totalDocs || 0),
                    testimonials: tests.totalDocs || 0,
                    programs: progs.totalDocs || 0
                })
            } catch (error) {
                console.error('Error fetching CMS stats:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchCmsStats()
    }, [])

    const quickActions = [
        { title: 'Ver Mensajes', icon: MessageSquare, count: stats.messages, href: '/dashboard/intranet/web-admin/messages', color: 'text-blue-600', bg: 'bg-blue-50' },
        { title: 'Citas Hoy', icon: Calendar, count: stats.appointments, href: '/dashboard/intranet/web-admin/appointments', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { title: 'Programas', icon: BookOpen, count: stats.programs, href: '/dashboard/intranet/web-admin/programs', color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { title: 'Testimonios', icon: MessageSquare, count: stats.testimonials, href: '/dashboard/intranet/web-admin/testimonials', color: 'text-rose-600', bg: 'bg-rose-50' },
    ]

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        Gestión Web <LayoutGrid className="h-8 w-8 text-amber-500" />
                    </h1>
                    <p className="text-slate-500 mt-2 text-lg">Panel de control del contenido público y marketing digital.</p>
                </div>
                <div className="flex gap-4">
                    <Link href="https://souldaykids.com/admin" target="_blank">
                        <Card className="p-4 flex items-center gap-3 border-none bg-slate-900 text-white shadow-xl hover:scale-105 transition-all cursor-pointer">
                            <Eye className="h-5 w-5" />
                            <span className="font-bold">Ir al Panel Avanzado (CMS)</span>
                        </Card>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {quickActions.map((action, i) => (
                    <Link key={i} href={action.href}>
                        <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl bg-white overflow-hidden hover:shadow-2xl transition-all cursor-pointer">
                            <CardContent className="p-8">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`h-12 w-12 rounded-2xl ${action.bg} flex items-center justify-center ${action.color}`}>
                                        <action.icon className="h-6 w-6" />
                                    </div>
                                    <ArrowRight className="h-5 w-5 text-slate-200" />
                                </div>
                                <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{action.title}</p>
                                <p className="text-4xl font-black text-slate-900">{loading ? '...' : action.count}</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] bg-white overflow-hidden">
                    <CardHeader className="p-10 pb-0">
                        <CardTitle className="text-2xl font-black flex items-center gap-3">
                            <TrendingUp className="text-emerald-500" /> Rendimiento Web
                        </CardTitle>
                        <CardDescription className="text-lg font-medium text-slate-400">Tráfico y conversiones de la última semana.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-10">
                        <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-[2rem] bg-slate-50/50">
                            <div className="text-center">
                                <MousePointer2 className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                                <p className="font-bold text-slate-400">Estadísticas de Google Analytics pronto...</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] bg-slate-900 text-white overflow-hidden">
                    <CardHeader className="p-10 pb-0">
                        <CardTitle className="text-2xl font-black flex items-center gap-3">
                            <CheckCircle2 className="text-amber-400" /> Estado del Sitio
                        </CardTitle>
                        <CardDescription className="text-lg font-medium text-white/50">Salud técnica y SEO de souldaykids.com</CardDescription>
                    </CardHeader>
                    <CardContent className="p-10 space-y-6">
                        <div className="flex justify-between items-center p-6 bg-white/5 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="font-bold">Servidor Principal</span>
                            </div>
                            <span className="text-xs font-black bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full uppercase tracking-tighter">Online</span>
                        </div>
                        <div className="flex justify-between items-center p-6 bg-white/5 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                                <span className="font-bold">Base de Datos Media</span>
                            </div>
                            <span className="text-xs font-black bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full uppercase tracking-tighter">Normal</span>
                        </div>
                        <div className="flex justify-between items-center p-6 bg-white/5 rounded-2xl border border-white/10">
                            <div className="flex items-center gap-4">
                                <Clock className="h-5 w-5 text-amber-400" />
                                <span className="font-bold">Último despliegue</span>
                            </div>
                            <span className="text-sm font-bold text-white/50">Hace 4 horas</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
