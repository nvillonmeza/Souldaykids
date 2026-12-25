"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import api from "@/lib/api"
import { FileText, Trash2, Calendar, BookOpen } from "lucide-react"

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([])
    const [courseSubjects, setCourseSubjects] = useState<any[]>([])
    const [formData, setFormData] = useState({
        courseSubjectId: "",
        title: "",
        description: "",
        type: "HOMEWORK" as any,
        dueDate: "",
        attachmentUrl: ""
    })

    useEffect(() => {
        fetchTasks()
        fetchCourseSubjects()
    }, [])

    const fetchTasks = async () => {
        try {
            const res = await api.get("/tasks")
            setTasks(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    const fetchCourseSubjects = async () => {
        try {
            const res = await api.get("/course-subjects")
            setCourseSubjects(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await api.post("/tasks", formData)
            alert("Tarea creada exitosamente")
            setFormData({
                courseSubjectId: "",
                title: "",
                description: "",
                type: "HOMEWORK",
                dueDate: "",
                attachmentUrl: ""
            })
            fetchTasks()
        } catch (error) {
            console.error(error)
            alert("Error al crear la tarea")
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("¿Eliminar esta tarea?")) return
        try {
            await api.delete(`/tasks/${id}`)
            fetchTasks()
        } catch (error) {
            console.error(error)
        }
    }

    const getTaskTypeLabel = (type: string) => {
        const labels: any = {
            HOMEWORK: "Tarea",
            PROJECT: "Proyecto",
            EXAM_REMINDER: "Recordatorio Examen",
            RESOURCE: "Material"
        }
        return labels[type] || type
    }

    const getTaskTypeBadge = (type: string) => {
        const colors: any = {
            HOMEWORK: "bg-blue-100 text-blue-800",
            PROJECT: "bg-purple-100 text-purple-800",
            EXAM_REMINDER: "bg-red-100 text-red-800",
            RESOURCE: "bg-green-100 text-green-800"
        }
        return colors[type] || "bg-gray-100 text-gray-800"
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Tareas y Recursos Académicos</h2>
                <p className="text-muted-foreground">Asigna deberes, proyectos y material de apoyo para tus materias</p>
            </div>

            {/* Create Task Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Crear Nueva Tarea</CardTitle>
                    <CardDescription>Asigna una actividad o comparte material educativo</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Materia</Label>
                                <Select
                                    value={formData.courseSubjectId}
                                    onValueChange={(v) => setFormData({ ...formData, courseSubjectId: v })}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccione una materia..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {courseSubjects.map((cs) => (
                                            <SelectItem key={cs.id} value={cs.id}>
                                                {cs.course?.name} - {cs.subject?.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label>Tipo</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v) => setFormData({ ...formData, type: v as any })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="HOMEWORK">Tarea</SelectItem>
                                        <SelectItem value="PROJECT">Proyecto</SelectItem>
                                        <SelectItem value="EXAM_REMINDER">Recordatorio de Examen</SelectItem>
                                        <SelectItem value="RESOURCE">Material de Apoyo</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="md:col-span-2">
                                <Label>Título</Label>
                                <Input
                                    placeholder="Ej: Resolver ejercicios del capítulo 5"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="md:col-span-2">
                                <Label>Descripción (opcional)</Label>
                                <Input
                                    placeholder="Instrucciones o detalles adicionales"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div>
                                <Label>Fecha de Entrega (opcional)</Label>
                                <Input
                                    type="datetime-local"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                />
                            </div>

                            <div>
                                <Label>URL Archivo Adjunto (opcional)</Label>
                                <Input
                                    placeholder="https://drive.google.com/..."
                                    value={formData.attachmentUrl}
                                    onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full">Publicar Tarea</Button>
                    </form>
                </CardContent>
            </Card>

            {/* Tasks List */}
            <Card>
                <CardHeader>
                    <CardTitle>Tareas Publicadas</CardTitle>
                </CardHeader>
                <CardContent>
                    {tasks.length === 0 ? (
                        <p className="text-muted-foreground text-center py-8">No hay tareas publicadas aún.</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead>Materia</TableHead>
                                    <TableHead>Título</TableHead>
                                    <TableHead>Fecha Entrega</TableHead>
                                    <TableHead>Adjunto</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tasks.map((task) => (
                                    <TableRow key={task.id}>
                                        <TableCell>
                                            <span className={`text-xs font-medium px-2 py-1 rounded ${getTaskTypeBadge(task.type)}`}>
                                                {getTaskTypeLabel(task.type)}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                                <div>
                                                    <p className="font-medium">{task.courseSubject?.subject?.name}</p>
                                                    <p className="text-xs text-muted-foreground">{task.courseSubject?.course?.name}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-medium">{task.title}</p>
                                            {task.description && (
                                                <p className="text-xs text-muted-foreground">{task.description}</p>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {task.dueDate ? (
                                                <div className="flex items-center gap-1 text-sm">
                                                    <Calendar className="h-3 w-3" />
                                                    {new Date(task.dueDate).toLocaleDateString()}
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">Sin fecha</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {task.attachmentUrl ? (
                                                <a
                                                    href={task.attachmentUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 text-blue-600 hover:underline text-sm"
                                                >
                                                    <FileText className="h-3 w-3" />
                                                    Ver archivo
                                                </a>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">Sin adjunto</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(task.id)}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
