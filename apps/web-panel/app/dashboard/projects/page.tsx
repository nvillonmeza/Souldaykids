'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
    Plus, Briefcase, Calendar, User, 
    ArrowRight, ListTodo, CheckCircle2, 
    Clock, Grid, Sparkles, TrendingUp
} from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import Link from 'next/link'

export default function ProjectsDashboard() {
    const [stats, setStats] = useState({
        totalProjects: 0,
        completedProjects: 0,
        activeTasks: 0,
        completedTasks: 0,
        totalTasks: 0
    })
    const [recentProjects, setRecentProjects] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [projectsRes, tasksRes] = await Promise.all([
                api.get('/intranet/projects'),
                api.get('/intranet/tasks')
            ])

            const projects = projectsRes.data
            const tasks = tasksRes.data

            setRecentProjects(projects.slice(0, 3))
            setStats({
                totalProjects: projects.length,
                completedProjects: projects.filter((p: any) => p.status === 'COMPLETED').length,
                activeTasks: tasks.filter((t: any) => t.status !== 'DONE').length,
                completedTasks: tasks.filter((t: any) => t.status === 'DONE').length,
                totalTasks: tasks.length
            })
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const modules = [
        {
            title: "Gestión Estratégica",
            desc: "Administra el portafolio completo de proyectos institucionales.",
            icon: Briefcase,
            href: "/dashboard/projects/list",
            color: "bg-violet-50 text-violet-600",
            stats: "Ver Proyectos"
        },
        {
            title: "Operaciones Kanban",
            desc: "Seguimiento ágil de tareas y flujo de trabajo diario.",
            icon: ListTodo,
            href: "/dashboard/tasks",
            color: "bg-blue-50 text-blue-600",
            stats: "Ver Tablero"
        },
        {
            title: "Reportes y KPIS",
            desc: "Próximamente: Análisis de rendimiento y productividad del equipo.",
            icon: TrendingUp,
            href: "#",
            color: "bg-emerald-50 text-emerald-600",
            stats: "Próximamente"
        }
    ]

    return (
        <div className="space-y-12 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        Centro de Control de Proyectos <Sparkles className="h-8 w-8 text-amber-400 fill-amber-400" />
                    </h1>
                    <p className="text-slate-500 mt-2 text-lg font-medium italic">Visión 360° de la ejecución estratégica y operativa.</p>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl bg-white overflow-hidden group hover:scale-105 transition-transform">
                    <CardContent className="p-8">
                        <div className="flex justify-between items-start mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-all">
                                <Briefcase className="h-6 u-6" />
                            </div>
                            <span className="text-sm font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">Real</span>
                        </div>
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Proyectos Totales</p>
                        <p className="text-4xl font-black text-slate-900">{loading ? '...' : stats.totalProjects}</p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl bg-white overflow-hidden group hover:scale-105 transition-transform">
                    <CardContent className="p-8">
                        <div className="flex justify-between items-start mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                <ListTodo className="h-6 w-6" />
                            </div>
                        </div>
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Tareas Activas</p>
                        <p className="text-4xl font-black text-slate-900">{loading ? '...' : stats.activeTasks}</p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl bg-white overflow-hidden group hover:scale-105 transition-transform">
                    <CardContent className="p-8">
                        <div className="flex justify-between items-start mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                                <CheckCircle2 className="h-6 w-6" />
                            </div>
                        </div>
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Tareas Listas</p>
                        <p className="text-4xl font-black text-slate-900">{loading ? '...' : stats.completedTasks}</p>
                    </CardContent>
                </Card>
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl bg-slate-900 overflow-hidden text-white shadow-2xl shadow-slate-400/20 active:scale-95 transition-transform cursor-default">
                    <CardContent className="p-8">
                        <div className="flex justify-between items-start mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                                <Clock className="h-6 w-6" />
                            </div>
                        </div>
                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Productividad</p>
                        <p className="text-4xl font-black">
                            {stats.totalTasks === 0 ? '0%' : Math.round((stats.completedTasks / (stats.totalTasks || 1)) * 100)}%
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Navigation Modules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {modules.map((m) => {
                    const Icon = m.icon
                    return (
                        <Link key={m.title} href={m.href} className="group">
                            <Card className="hover:shadow-2xl hover:-translate-y-2 transition-all border-none rounded-[2.5rem] overflow-hidden bg-white h-full flex flex-col border-b-8 border-b-transparent hover:border-b-violet-500">
                                <CardContent className="p-10 flex-1">
                                    <div className={`h-20 w-20 rounded-[2rem] ${m.color} flex items-center justify-center mb-8 group-hover:rotate-12 transition-all duration-500`}>
                                        <Icon className="h-10 w-10" />
                                    </div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-black text-2xl text-slate-900">{m.title}</h3>
                                        <ArrowRight className="h-6 w-6 text-slate-200 group-hover:translate-x-2 group-hover:text-violet-500 transition-all" />
                                    </div>
                                    <p className="text-slate-500 font-bold leading-relaxed mb-6">{m.desc}</p>
                                    <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-violet-500">{m.stats}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    )
                })}
            </div>

            {/* Recent Progress */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                        Proyectos Recientes <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    </h2>
                    <Link href="/dashboard/projects/list">
                        <Button variant="ghost" className="text-violet-600 font-black hover:bg-violet-50 rounded-xl px-6">Ver todos</Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {loading ? (
                        Array(3).fill(0).map((_, i) => (
                            <Card key={i} className="h-64 w-full bg-white rounded-[2rem] animate-pulse border-none shadow-sm" />
                        ))
                    ) : recentProjects.length === 0 ? (
                        <div className="col-span-full py-20 bg-white rounded-[2.5rem] flex flex-col items-center justify-center text-slate-200 italic font-bold">
                            <Grid className="h-16 w-16 mb-4 opacity-10" />
                            No hay proyectos activos registrados.
                        </div>
                    ) : (
                        recentProjects.map((proj) => (
                            <Card key={proj.id} className="border-none shadow-xl shadow-slate-100 rounded-[2rem] overflow-hidden bg-white group hover:shadow-2xl transition-all">
                                <div className="p-8">
                                    <div className="flex items-center justify-between mb-6">
                                        <Badge className="bg-slate-50 text-slate-400 border-none font-black text-[10px] tracking-widest rounded-lg px-2 uppercase shadow-none">{proj.status}</Badge>
                                        <Calendar className="h-4 w-4 text-slate-200" />
                                    </div>
                                    <h3 className="font-black text-xl text-slate-900 group-hover:text-violet-600 transition-colors mb-6 line-clamp-1">{proj.title}</h3>
                                    
                                    <div className="flex items-center gap-4 mt-6 pt-6 border-t border-slate-50">
                                        <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 font-black">
                                            {proj.manager?.avatarUrl ? <img src={proj.manager.avatarUrl} className="h-full w-full object-cover rounded-2xl" /> : proj.manager?.fullName?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Responsable</p>
                                            <p className="text-sm font-bold text-slate-600 truncate">{proj.manager?.fullName || 'Sin líder'}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
