'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import api from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Users, Pencil, Trash2, X, PlusCircle, LayoutGrid, Calendar, Sparkles } from 'lucide-react'

const courseSchema = z.object({
    name: z.string().min(2, "Nombre requerido"),
    academicPeriodId: z.string().optional().or(z.literal("")),
    responsibleTeacher: z.string().optional(),
})

export default function CoursesPage() {
    const [courses, setCourses] = useState<any[]>([])
    const [periods, setPeriods] = useState<any[]>([])
    const [staff, setStaff] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    const form = useForm<z.infer<typeof courseSchema>>({
        resolver: zodResolver(courseSchema),
        defaultValues: {
            name: "",
            academicPeriodId: "",
            responsibleTeacher: "",
        },
    })

    const fetchData = async () => {
        try {
            const [pRes, cRes, sRes] = await Promise.all([
                api.get("/academic-periods").catch(() => ({ data: [] })),
                api.get("/courses").catch(() => ({ data: [] })),
                api.get("/staff").catch(() => ({ data: [] }))
            ])
            setPeriods(Array.isArray(pRes.data) ? pRes.data : [])
            setCourses(Array.isArray(cRes.data) ? cRes.data : [])
            setStaff(Array.isArray(sRes.data) ? sRes.data : [])
        } catch (e) {
            console.error("Error loading data", e)
        }
    }

    useEffect(() => { fetchData() }, [])

    const onSubmit = async (values: z.infer<typeof courseSchema>) => {
        setLoading(true)
        try {
            const payload = {
                name: values.name,
                academicPeriodId: values.academicPeriodId || undefined,
                responsibleTeacher: values.responsibleTeacher || undefined,
            }
            
            if (isEditing && editingId) {
                await api.post(`/courses/${editingId}`, payload)
                alert("Sala actualizada con éxito")
            } else {
                await api.post("/courses", payload)
                alert("Sala creada con éxito")
            }
            
            resetForm()
            fetchData()
        } catch (error: any) {
            console.error("Error", error)
            alert(error.response?.data?.message || "Error al procesar la sala.")
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (course: any) => {
        setIsEditing(true)
        setEditingId(course.id)
        form.reset({
            name: course.name,
            academicPeriodId: course.academicPeriodId || "",
            responsibleTeacher: course.responsibleTeacher || "",
        })
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleDelete = async (id: string) => {
        if (!confirm("¿Seguro que deseas eliminar esta sala? Si tiene alumnos matriculados, primero deben ser reasignados.")) return
        try {
            await api.delete(`/courses/${id}`)
            fetchData()
        } catch (e: any) {
            alert(e.response?.data?.message || "Error al eliminar la sala.")
        }
    }

    const resetForm = () => {
        setIsEditing(false)
        setEditingId(null)
        form.reset({
            name: "",
            academicPeriodId: "",
            responsibleTeacher: "",
        })
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Salas y Grupos Pedagógicos</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-sky-50 text-sky-600 border border-sky-200">
                            {courses.length} Salas Activas
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
                        Organización de aulas por nivel, período lectivo y docente responsable.
                    </p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Formulario Lateral */}
                <Card className="lg:col-span-5 rounded-3xl border border-slate-200/80 shadow-sm bg-white p-6 h-fit">
                    <CardHeader className="p-0 mb-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
                                    <LayoutGrid className="h-4 w-4" />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-wide">
                                        {isEditing ? 'Editar Sala' : 'Nueva Sala'}
                                    </CardTitle>
                                    <CardDescription className="text-xs text-slate-400">
                                        {isEditing ? 'Modificando grupo existente' : 'Configura un nuevo salón de clases'}
                                    </CardDescription>
                                </div>
                            </div>
                            {isEditing && (
                                <Button variant="ghost" size="sm" onClick={resetForm} className="h-8 w-8 p-0 text-slate-400 hover:text-slate-600">
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1.5">
                                            <FormLabel className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                Nombre de la Sala
                                            </FormLabel>
                                            <FormControl>
                                                <Input 
                                                    placeholder="Ej: Guardería, Pre Maternal, Nido..." 
                                                    className="h-11 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800" 
                                                    {...field} 
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="responsibleTeacher"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1.5">
                                            <FormLabel className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                Docente / Maestra a Cargo
                                            </FormLabel>
                                            <FormControl>
                                                <select
                                                    value={field.value || ''}
                                                    onChange={(e) => field.onChange(e.target.value)}
                                                    className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                                                >
                                                    <option value="">Seleccionar colaboradora...</option>
                                                    {staff.map((s) => {
                                                        const name = (s.fullName || s.user?.fullName || s.identification || `Colaboradora-${s.id}`).trim() || `Colaboradora-${s.id}`
                                                        return (
                                                            <option key={s.id} value={name}>
                                                                {name} {s.position ? `(${s.position})` : ''}
                                                            </option>
                                                        )
                                                    })}
                                                </select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="academicPeriodId"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1.5">
                                            <FormLabel className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                Año Lectivo
                                            </FormLabel>
                                            <FormControl>
                                                <select
                                                    value={field.value || ''}
                                                    onChange={(e) => field.onChange(e.target.value)}
                                                    className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                                                >
                                                    <option value="">Seleccionar período...</option>
                                                    {periods.map((p) => (
                                                        <option key={p.id} value={p.id}>
                                                            {p.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="pt-2">
                                    <Button 
                                        type="submit" 
                                        disabled={loading}
                                        className="w-full h-11 bg-slate-900 text-white rounded-xl font-black uppercase tracking-wider text-xs hover:bg-slate-800 transition-all shadow-md"
                                    >
                                        {loading ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Crear Sala'}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                {/* Lista de Salas */}
                <div className="lg:col-span-7 space-y-3">
                    {courses.length === 0 ? (
                        <Card className="rounded-3xl border border-slate-200/80 p-12 text-center bg-white shadow-sm">
                            <Users className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                            <p className="text-sm font-bold text-slate-600">No hay salas creadas</p>
                            <p className="text-xs text-slate-400 mt-1">Crea tu primera sala desde el formulario lateral.</p>
                        </Card>
                    ) : (
                        courses.map((course) => (
                            <Card key={course.id} className="rounded-2xl border border-slate-200/80 p-4 bg-white shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="h-11 w-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-sm flex-shrink-0">
                                            <Users className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-black text-slate-800 truncate uppercase">
                                                {course.name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] font-bold text-slate-400">
                                                    Docente:
                                                </span>
                                                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                    {course.responsibleTeacher || "No asignada"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Período</p>
                                            <p className="text-xs font-bold text-slate-700">{course.academicPeriod?.name || 'Vigente'}</p>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                onClick={() => handleEdit(course)} 
                                                className="h-8 w-8 p-0 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                                                title="Editar"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                onClick={() => handleDelete(course.id)} 
                                                className="h-8 w-8 p-0 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                                                title="Eliminar"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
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
