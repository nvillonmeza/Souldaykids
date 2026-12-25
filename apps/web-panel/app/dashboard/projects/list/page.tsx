'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
    Plus, Briefcase, Calendar, User, 
    ArrowRight, Search, Filter, X,
    MoreVertical, Pencil, Trash2,
    AlertCircle, Grid
} from 'lucide-react'
import Link from 'next/link'

export default function ProjectsList() {
    const [projects, setProjects] = useState<any[]>([])
    const [staff, setStaff] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingProject, setEditingProject] = useState<any>(null)
    const [searchQuery, setSearchQuery] = useState('')

    const [form, setForm] = useState({
        title: '',
        description: '',
        managerId: '',
        startDate: '',
        endDate: '',
        status: 'PLANNING'
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [pRes, sRes] = await Promise.all([
                api.get('/intranet/projects'),
                api.get('/staff')
            ])
            setProjects(pRes.data)
            setStaff(sRes.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingProject) {
                await api.put(`/intranet/projects/${editingProject.id}`, form)
            } else {
                await api.post('/intranet/projects', form)
            }
            setShowModal(false)
            setEditingProject(null)
            setForm({ title: '', description: '', managerId: '', startDate: '', endDate: '', status: 'PLANNING' })
            fetchData()
        } catch (err) {
            console.error(err)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("¿Estás seguro de eliminar este proyecto? Se eliminarán todas sus tareas asociadas.")) return
        try {
            await api.delete(`/intranet/projects/${id}`)
            fetchData()
        } catch (err) {
            console.error(err)
        }
    }

    const openEditModal = (proj: any) => {
        setEditingProject(proj)
        setForm({
            title: proj.title,
            description: proj.description || '',
            managerId: proj.managerId || '',
            startDate: proj.startDate ? proj.startDate.split('T')[0] : '',
            endDate: proj.endDate ? proj.endDate.split('T')[0] : '',
            status: proj.status
        })
        setShowModal(true)
    }

    const filteredProjects = projects.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-10 animate-in fade-in duration-500 pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                        Portafolio de Proyectos <Briefcase className="h-10 w-10 text-violet-500 fill-violet-100" />
                    </h1>
                    <p className="text-slate-500 mt-2 font-bold uppercase text-[10px] tracking-[0.2em]">Gestión estratégica y visibilidad de objetivos</p>
                </div>
                <Button 
                    onClick={() => {
                        setEditingProject(null)
                        setForm({ title: '', description: '', managerId: '', startDate: '', endDate: '', status: 'PLANNING' })
                        setShowModal(true)
                    }}
                    className="h-16 px-10 rounded-[2rem] bg-slate-900 font-black text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all flex gap-3"
                >
                    <Plus className="h-5 w-5" /> NUEVO PROYECTO
                </Button>
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-violet-500 transition-colors" />
                    <Input 
                        placeholder="Buscar por nombre o descripción..." 
                        className="h-16 pl-14 pr-6 rounded-[2rem] border-none shadow-xl shadow-slate-200/50 bg-white font-bold text-slate-600 focus:ring-2 focus:ring-violet-500/20"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <Card key={i} className="h-44 w-full bg-white rounded-[2.5rem] animate-pulse border-none shadow-sm" />
                    ))
                ) : filteredProjects.length === 0 ? (
                    <div className="py-32 bg-white rounded-[3rem] flex flex-col items-center justify-center text-slate-300 italic font-bold shadow-xl shadow-slate-100">
                        <Grid className="h-20 w-20 mb-6 opacity-10" />
                        No se encontraron proyectos activos.
                    </div>
                ) : (
                    filteredProjects.map((proj) => (
                        <Card key={proj.id} className="group border-none shadow-xl shadow-slate-100 hover:shadow-2xl hover:-translate-y-1 transition-all rounded-[2.5rem] overflow-hidden bg-white">
                            <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row items-stretch">
                                    <div className="flex-1 p-10 flex items-center gap-10">
                                        <div className="h-24 w-24 rounded-[2.5rem] bg-violet-600 flex items-center justify-center text-white shadow-xl shadow-violet-200 group-hover:rotate-6 transition-all duration-500">
                                            <Briefcase className="h-10 w-10" />
                                        </div>
                                        <div className="flex-1 space-y-3">
                                            <div className="flex items-center gap-4">
                                                <h3 className="text-2xl font-black text-slate-900 leading-tight">{proj.title}</h3>
                                                <Badge className={
                                                    proj.status === 'COMPLETED' ? "bg-emerald-50 text-emerald-600" :
                                                    proj.status === 'ACTIVE' ? "bg-blue-50 text-blue-600" :
                                                    "bg-slate-50 text-slate-400"
                                                 + " border-none font-black text-[10px] uppercase tracking-widest rounded-lg px-3 shadow-none"}>
                                                    {proj.status}
                                                </Badge>
                                            </div>
                                            <p className="text-slate-500 font-bold max-w-2xl line-clamp-1">{proj.description || 'Sin descripción estratégica definida'}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-slate-50 p-10 flex flex-wrap md:flex-nowrap items-center gap-12 border-l border-slate-100/50">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-200">
                                                {proj.manager?.avatarUrl ? <img src={proj.manager.avatarUrl} className="h-full w-full object-cover rounded-2xl" /> : <User className="h-5 w-5" />}
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-0.5">Responsable</p>
                                                <p className="text-sm font-black text-slate-700">{proj.manager?.fullName || 'No asignado'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-200">
                                                <Calendar className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-0.5">Tareas</p>
                                                <p className="text-sm font-black text-slate-700">{proj._count?.tasks || 0} Entregables</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                onClick={() => openEditModal(proj)}
                                                className="h-14 w-14 rounded-2xl text-slate-300 hover:bg-white hover:text-violet-600 shadow-none hover:shadow-lg transition-all"
                                            >
                                                <Pencil className="h-5 w-5" />
                                            </Button>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                onClick={() => handleDelete(proj.id)}
                                                className="h-14 w-14 rounded-2xl text-slate-300 hover:bg-rose-50 hover:text-rose-600 shadow-none hover:shadow-lg transition-all"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </Button>
                                            <Link href="/dashboard/tasks">
                                                <Button size="icon" className="h-14 w-14 rounded-2xl bg-white text-violet-600 shadow-lg hover:bg-violet-600 hover:text-white transition-all border-none">
                                                    <ArrowRight className="h-6 w-6" />
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-start md:items-center justify-center p-4 overflow-y-auto py-10">
                    <Card className="w-full max-w-2xl shadow-2xl rounded-3xl border-none animate-in zoom-in-95 duration-200 bg-white p-6 md:p-10 my-auto">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{editingProject ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h2>
                                <p className="text-slate-400 font-black uppercase text-[10px] tracking-[0.2em] mt-2">Definición de objetivo organizacional</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setShowModal(false)} className="rounded-2xl text-slate-300 hover:bg-slate-50 hover:text-rose-500 shrink-0">
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Título del Objetivo</label>
                                <Input 
                                    required
                                    value={form.title}
                                    onChange={e => setForm({...form, title: e.target.value})}
                                    placeholder="Ej: Optimización de Procesos Académicos" 
                                    className="h-14 md:h-16 rounded-2xl border-slate-200 bg-slate-50/50 font-bold px-6 text-slate-700 focus:bg-white focus:ring-4 focus:ring-violet-500/10 transition-all" 
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Descripción Estratégica</label>
                                <textarea 
                                    value={form.description}
                                    onChange={e => setForm({...form, description: e.target.value})}
                                    placeholder="Define el impacto y alcance de este proyecto..." 
                                    className="w-full min-h-[100px] md:min-h-[120px] rounded-2xl border border-slate-200 bg-slate-50/50 p-6 font-bold text-slate-700 focus:bg-white focus:ring-4 focus:ring-violet-500/10 transition-all outline-none resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Líder del Proyecto</label>
                                    <select 
                                        required
                                        value={form.managerId}
                                        onChange={e => setForm({...form, managerId: e.target.value})}
                                        className="w-full h-14 md:h-16 rounded-2xl border border-slate-200 bg-slate-50/50 px-6 font-black text-slate-700 outline-none appearance-none focus:bg-white transition-all"
                                    >
                                        <option value="">Seleccionar Líder</option>
                                        {staff.map(s => <option key={s.user.id} value={s.user.id}>{s.user.fullName}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Estado Actual</label>
                                    <select 
                                        value={form.status}
                                        onChange={e => setForm({...form, status: e.target.value})}
                                        className="w-full h-14 md:h-16 rounded-2xl border border-slate-200 bg-slate-50/50 px-6 font-black text-slate-700 outline-none appearance-none focus:bg-white transition-all text-violet-600"
                                    >
                                        <option value="PLANNING">PLANIFICACIÓN</option>
                                        <option value="ACTIVE">EN EJECUCIÓN</option>
                                        <option value="ON_HOLD">EN PAUSA</option>
                                        <option value="COMPLETED">FINALIZADO</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Fecha Inicio</label>
                                    <Input 
                                        type="date"
                                        value={form.startDate}
                                        className="h-14 md:h-16 rounded-2xl border-slate-200 bg-slate-50/50 font-bold px-6" 
                                        onChange={e => setForm({...form, startDate: e.target.value})}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Fecha Fin (Est)</label>
                                    <Input 
                                        type="date"
                                        value={form.endDate}
                                        className="h-14 md:h-16 rounded-2xl border-slate-200 bg-slate-50/50 font-bold px-6" 
                                        onChange={e => setForm({...form, endDate: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row gap-4 md:gap-6">
                                <Button type="button" variant="ghost" className="w-full md:flex-1 h-14 md:h-16 rounded-2xl font-black text-slate-400 hover:bg-slate-50" onClick={() => setShowModal(false)}>CANCELAR</Button>
                                <Button type="submit" className="w-full md:flex-2 px-10 h-14 md:h-16 rounded-2xl bg-slate-900 font-black text-white shadow-xl hover:scale-105 active:scale-95 transition-all">
                                    {editingProject ? 'GUARDAR CAMBIOS' : 'INICIAR PROYECTO'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    )
}
