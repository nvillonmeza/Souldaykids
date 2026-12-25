'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
    Plus, Clock, User, CheckCircle2, 
    AlertCircle, Search, Filter, X,
    MoreHorizontal, Pencil, Trash2, 
    ChevronRight, Briefcase
} from 'lucide-react'

const COLUMNS = [
    { id: 'TODO', label: 'POR HACER', color: 'bg-slate-100 text-slate-500' },
    { id: 'IN_PROGRESS', label: 'EN PROCESO', color: 'bg-blue-100 text-blue-600' },
    { id: 'REVIEW', label: 'REVISIÓN', color: 'bg-amber-100 text-amber-600' },
    { id: 'DONE', label: 'HECHO', color: 'bg-emerald-100 text-emerald-600' },
]

export default function KanbanBoard() {
    const [tasks, setTasks] = useState<any[]>([])
    const [projects, setProjects] = useState<any[]>([])
    const [staff, setStaff] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingTask, setEditingTask] = useState<any>(null)
    const [searchQuery, setSearchQuery] = useState('')

    const [form, setForm] = useState({
        title: '',
        description: '',
        projectId: '',
        assigneeId: '',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: ''
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [tRes, pRes, sRes] = await Promise.all([
                api.get('/intranet/tasks'),
                api.get('/intranet/projects'),
                api.get('/staff')
            ])
            setTasks(tRes.data)
            setProjects(pRes.data)
            setStaff(sRes.data)
        } catch (err) {
            console.error("Error al sincronizar tablero:", err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingTask) {
                await api.put(`/intranet/tasks/${editingTask.id}`, form)
            } else {
                await api.post('/intranet/tasks', form)
            }
            setShowModal(false)
            setEditingTask(null)
            fetchData()
        } catch (err) {
            console.error("No se pudo procesar la tarea:", err)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("¿Eliminar esta tarea definitivamente?")) return
        try {
            await api.delete(`/intranet/tasks/${id}`)
            fetchData()
        } catch (err) {
            console.error(err)
        }
    }

    const updateStatus = async (taskId: string, currentStatus: string) => {
        const currentIndex = COLUMNS.findIndex(c => c.id === currentStatus)
        if (currentIndex < 0 || currentIndex >= COLUMNS.length - 1) return
        
        const nextStatus = COLUMNS[currentIndex + 1]?.id
        if (!nextStatus) return

        try {
            await api.put(`/intranet/tasks/${taskId}/status`, { status: nextStatus })
            fetchData()
        } catch (err) {
            console.error(err)
        }
    }

    const openEditModal = (task: any) => {
        setEditingTask(task)
        setForm({
            title: task.title,
            description: task.description || '',
            projectId: task.projectId,
            assigneeId: task.assigneeId || '',
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
        })
        setShowModal(true)
    }

    const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                        Tablero Kanban <CheckCircle2 className="h-10 w-10 text-emerald-500 fill-emerald-100" />
                    </h1>
                    <p className="text-slate-500 mt-2 font-bold uppercase text-[10px] tracking-[0.2em]">Flujo de trabajo operacional por objetivos</p>
                </div>
                <div className="flex gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-violet-500 transition-colors" />
                        <Input 
                            placeholder="Buscar tarea..." 
                            className="h-14 px-12 rounded-2xl border-none shadow-lg shadow-slate-200/50 bg-white font-bold text-slate-600 focus:ring-2 focus:ring-violet-500/20 w-64"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button 
                        onClick={() => {
                            setEditingTask(null)
                            setForm({
                                title: '', description: '', projectId: projects[0]?.id || '',
                                assigneeId: '', status: 'TODO', priority: 'MEDIUM', dueDate: ''
                            })
                            setShowModal(true)
                        }}
                        className="h-14 px-8 rounded-2xl bg-slate-900 font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex gap-3"
                    >
                        <Plus className="h-5 w-5" /> NUEVA TAREA
                    </Button>
                </div>
            </div>

            {/* Kanban Columns */}
            <div className="flex gap-8 overflow-x-auto pb-4 min-h-[70vh]">
                {COLUMNS.map((col) => (
                    <div key={col.id} className="flex-1 min-w-[320px] bg-slate-100/40 rounded-[2.5rem] p-6 flex flex-col group/col">
                        <div className="flex items-center justify-between mb-8 px-4">
                            <div className="flex items-center gap-3">
                                <Badge className={`${col.color} border-none font-black text-[10px] tracking-widest px-3 py-1 rounded-lg uppercase`}>
                                    {col.label}
                                </Badge>
                                <span className="text-sm font-black text-slate-300">{filteredTasks.filter(t => t.status === col.id).length}</span>
                            </div>
                        </div>
                        
                        <div className="space-y-5 flex-1 overflow-y-auto max-h-[calc(100vh-350px)] scrollbar-hide">
                            {loading ? (
                                <div className="h-24 w-full bg-white rounded-2xl animate-pulse" />
                            ) : filteredTasks.filter(task => task.status === col.id).length === 0 ? (
                                <div className="py-20 flex flex-col items-center justify-center text-slate-200 italic font-bold">
                                    <Clock className="h-12 w-12 mb-3 opacity-10" />
                                    Sin tareas
                                </div>
                            ) : (
                                filteredTasks.filter(task => task.status === col.id).map((task) => (
                                    <Card key={task.id} className="border-none shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all rounded-[1.8rem] bg-white group/card relative overflow-hidden">
                                        <CardContent className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <Badge className={`
                                                    ${task.priority === 'CRITICAL' ? 'bg-rose-50 text-rose-500' : 
                                                      task.priority === 'HIGH' ? 'bg-orange-50 text-orange-500' : 
                                                      task.priority === 'MEDIUM' ? 'bg-blue-50 text-blue-500' : 'bg-slate-50 text-slate-400'}
                                                    border-none font-black text-[9px] px-2 py-0.5 rounded-md uppercase tracking-tighter
                                                `}>
                                                    {task.priority}
                                                </Badge>
                                                <div className="flex gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity">
                                                    <Button variant="ghost" size="icon" onClick={() => openEditModal(task)} className="h-7 w-7 rounded-lg text-slate-300 hover:text-violet-500">
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(task.id)} className="h-7 w-7 rounded-lg text-slate-300 hover:text-rose-500">
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <h4 className="font-black text-slate-800 text-[15px] leading-snug mb-2 group-hover/card:text-violet-600 transition-colors">{task.title}</h4>
                                            {task.description && <p className="text-slate-400 text-xs font-bold line-clamp-2 mb-4">{task.description}</p>}
                                            
                                            <div className="flex items-center gap-2 mb-6">
                                                <Briefcase className="h-3 w-3 text-slate-300" />
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter truncate max-w-[150px]">{task.project?.title}</span>
                                            </div>

                                            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100 overflow-hidden text-slate-300">
                                                        {task.assignee?.avatarUrl ? <img src={task.assignee.avatarUrl} className="h-full w-full object-cover" /> : <div className="text-[10px] font-black">{task.assignee?.fullName?.charAt(0) || <User className="h-3 w-3" />}</div>}
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">{task.assignee?.fullName?.split(' ')[0] || 'SIN ASIGNAR'}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {col.id !== 'DONE' && (
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon" 
                                                            onClick={() => updateStatus(task.id, task.status)}
                                                            className="h-8 w-8 rounded-xl text-slate-300 hover:bg-slate-50 hover:text-violet-500"
                                                        >
                                                            <ChevronRight className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-start md:items-center justify-center p-4 overflow-y-auto py-10">
                    <Card className="w-full max-w-2xl shadow-2xl rounded-3xl border-none animate-in zoom-in-95 duration-200 bg-white p-6 md:p-10 my-auto">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{editingTask ? 'Editar Actividad' : 'Nueva Actividad'}</h2>
                                <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest mt-2">Configuración operativa del flujo de trabajo</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setShowModal(false)} className="rounded-2xl text-slate-300 hover:bg-slate-50 hover:text-rose-500 shrink-0">
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Título de la Tarea</label>
                                <Input 
                                    required
                                    value={form.title}
                                    onChange={e => setForm({...form, title: e.target.value})}
                                    placeholder="Ej: Análisis de requerimientos técnicos" 
                                    className="h-14 md:h-16 rounded-2xl border-slate-200 bg-slate-50/50 font-bold px-6 text-slate-700 focus:bg-white focus:ring-4 focus:ring-violet-500/10 transition-all" 
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Proyecto Objetivo</label>
                                    <select 
                                        required
                                        value={form.projectId}
                                        onChange={e => setForm({...form, projectId: e.target.value})}
                                        className="w-full h-14 md:h-16 rounded-2xl border border-slate-200 bg-slate-50/50 px-6 font-black text-slate-700 outline-none appearance-none focus:bg-white transition-all"
                                    >
                                        <option value="">Seleccionar Proyecto</option>
                                        {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Colaborador Asignado</label>
                                    <select 
                                        value={form.assigneeId}
                                        onChange={e => setForm({...form, assigneeId: e.target.value})}
                                        className="w-full h-14 md:h-16 rounded-2xl border border-slate-200 bg-slate-50/50 px-6 font-black text-slate-700 outline-none appearance-none focus:bg-white transition-all"
                                    >
                                        <option value="">Cualquier Colaborador</option>
                                        {staff.map(s => <option key={s.user.id} value={s.user.id}>{s.user.fullName}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Prioridad</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => (
                                            <Button 
                                                key={p}
                                                type="button"
                                                variant={form.priority === p ? 'default' : 'outline'}
                                                onClick={() => setForm({...form, priority: p})}
                                                className={`rounded-xl h-12 md:h-14 font-black text-[10px] uppercase border-slate-100 ${form.priority === p ? 'bg-violet-600' : 'text-slate-400'}`}
                                            >
                                                {p}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2">Fecha Estimada</label>
                                    <Input 
                                        type="date"
                                        value={form.dueDate}
                                        className="h-14 md:h-16 rounded-2xl border-slate-200 bg-slate-50/50 font-bold px-6" 
                                        onChange={e => setForm({...form, dueDate: e.target.value})}
                                    />
                                </div>
                            </div>

                            <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row gap-4 md:gap-6">
                                <Button type="button" variant="ghost" className="w-full md:flex-1 h-14 md:h-16 rounded-2xl font-black text-slate-400 hover:bg-slate-50" onClick={() => setShowModal(false)}>CANCELAR</Button>
                                <Button type="submit" className="w-full md:flex-2 px-10 h-14 md:h-16 rounded-2xl bg-slate-900 font-black text-white shadow-xl hover:scale-105 active:scale-95 transition-all">
                                    {editingTask ? 'GUARDAR TAREA' : 'LANZAR TAREA'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    )
}
