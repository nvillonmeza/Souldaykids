"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const assignSchema = z.object({
    courseId: z.string().min(1, "Curso requerido"),
    subjectId: z.string().min(1, "Materia requerida"),
})

export default function CurriculumPage() {
    const [courses, setCourses] = useState<any[]>([])
    const [subjects, setSubjects] = useState<any[]>([])

    const [selectedCourseId, setSelectedCourseId] = useState<string>("")
    const [courseSubjects, setCourseSubjects] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const form = useForm<any>({
        resolver: zodResolver(assignSchema),
        defaultValues: {
            courseId: "",
            subjectId: "",
        },
    })

    const fetchInitialData = async () => {
        try {
            const [cRes, sRes] = await Promise.all([
                api.get("/courses"),
                api.get("/subjects") // Assuming I have a generic finding for subjects
            ])
            setCourses(cRes.data)
            setSubjects(sRes.data)
        } catch (error) {
            console.error(error)
        }
    }

    const fetchCourseSubjects = async (cId: string) => {
        if (!cId) return
        try {
            const res = await api.get(`/course-subjects?courseId=${cId}`)
            setCourseSubjects(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        fetchInitialData()
    }, [])

    useEffect(() => {
        if (selectedCourseId) {
            fetchCourseSubjects(selectedCourseId)
            form.setValue("courseId", selectedCourseId)
        }
    }, [selectedCourseId])

    const onSubmit = async (values: any) => {
        setLoading(true)
        try {
            await api.post("/course-subjects", values)
            form.reset({ courseId: values.courseId, subjectId: "" }) // Keep course selected
            fetchCourseSubjects(values.courseId)
        } catch (error) {
            console.error("Error assigning subject", error)
            alert("Error al asignar materia")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Malla Curricular</h2>

            <div className="flex gap-4 items-center">
                <Select onValueChange={setSelectedCourseId} value={selectedCourseId}>
                    <SelectTrigger className="w-[300px]">
                        <SelectValue placeholder="Seleccionar Curso..." />
                    </SelectTrigger>
                    <SelectContent>
                        {courses.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {selectedCourseId && (
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Asignar Materia</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="subjectId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Materia</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Seleccionar Materia..." />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {subjects.map((s) => (
                                                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <Button type="submit" disabled={loading}>Asignar</Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Materias del Curso</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {courseSubjects.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No hay materias asignadas.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {courseSubjects.map((cs) => (
                                        <li key={cs.id} className="p-2 border rounded flex justify-between">
                                            <span>{cs.subject.name}</span>
                                            <span className="text-xs text-muted-foreground">{cs.teacher?.user?.fullName || "Sin profesor"}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
