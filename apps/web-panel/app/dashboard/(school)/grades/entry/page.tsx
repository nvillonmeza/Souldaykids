"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function GradeEntryPage() {
    const [courses, setCourses] = useState<any[]>([])
    const [courseSubjects, setCourseSubjects] = useState<any[]>([])

    const [selectedCourseId, setSelectedCourseId] = useState<string>("")
    const [selectedSubjectId, setSelectedSubjectId] = useState<string>("") // This is courseSubjectId actually

    const [students, setStudents] = useState<any[]>([])
    const [grades, setGrades] = useState<Record<string, number>>({}) // Map enrollmentId -> score
    const [comments, setComments] = useState<Record<string, string>>({}) // Map enrollmentId -> comment

    const [loading, setLoading] = useState(false)

    useEffect(() => {
        api.get("/courses").then(res => setCourses(res.data))
    }, [])

    useEffect(() => {
        if (!selectedCourseId) {
            setCourseSubjects([])
            return
        }
        api.get(`/course-subjects?courseId=${selectedCourseId}`).then(res => setCourseSubjects(res.data))
    }, [selectedCourseId])

    const loadGradebook = async () => {
        if (!selectedCourseId || !selectedSubjectId) return
        setLoading(true)
        try {
            // Get Enrollments (Students in this course)
            // Ideally we need an endpoint to get enrollments by course. 
            // `EnrollmentController.findAll` currently gets ALL enrollments for tenant. We need filter.
            // But let's assume I can filter in frontend or I updated the API? 
            // I haven't updated Enrollment API to filter by course. 
            // I should update EnrollmentController/Service to accept courseId filter.
            // For now, I'll fetch all and filter client side (Not scalable but works for demo).
            const enrollRes = await api.get("/enrollments")
            const courseEnrollments = enrollRes.data.filter((e: any) => e.courseId === selectedCourseId)

            // Get Existing Grades for this subject
            const gradesRes = await api.get(`/grades?courseSubjectId=${selectedSubjectId}`)
            const existingGrades = gradesRes.data

            setStudents(courseEnrollments)

            // Map existing grades to state
            const gradeMap: Record<string, number> = {}
            const commentMap: Record<string, string> = {}

            existingGrades.forEach((g: any) => {
                gradeMap[g.enrollmentId] = Number(g.score)
                if (g.comments) commentMap[g.enrollmentId] = g.comments
            })

            setGrades(gradeMap)
            setComments(commentMap)

        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadGradebook()
    }, [selectedSubjectId])

    const handleScoreChange = (enrollmentId: string, val: string) => {
        setGrades(prev => ({ ...prev, [enrollmentId]: Number(val) }))
    }

    const saveGrades = async () => {
        setLoading(true)
        try {
            const promises = students.map(student => {
                const enrollmentId = student.id
                const score = grades[enrollmentId]

                if (score === undefined) return null // Skip if no grade entered

                return api.post("/grades", {
                    enrollmentId,
                    courseSubjectId: selectedSubjectId,
                    term: "Q1", // Hardcoded for MVP
                    score: score,
                    comments: comments[enrollmentId]
                })
            })

            await Promise.all(promises)
            alert("Notas guardadas correctamente")
        } catch (error) {
            console.error(error)
            alert("Error al guardar notas")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Ingreso de Notas</h2>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="w-[300px]">
                    <Label>Curso</Label>
                    <Select onValueChange={setSelectedCourseId} value={selectedCourseId}>
                        <SelectTrigger>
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
                    <div className="w-[300px]">
                        <Label>Materia</Label>
                        <Select onValueChange={setSelectedSubjectId} value={selectedSubjectId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar Materia..." />
                            </SelectTrigger>
                            <SelectContent>
                                {courseSubjects.map((cs) => (
                                    <SelectItem key={cs.id} value={cs.id}>{cs.subject.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {selectedSubjectId && (
                <Card>
                    <CardHeader>
                        <CardTitle>Listado de Estudiantes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? <p>Cargando...</p> : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-12 gap-4 font-bold border-b pb-2">
                                    <div className="col-span-6">Estudiante</div>
                                    <div className="col-span-2">Nota (Q1)</div>
                                    <div className="col-span-4">Observación</div>
                                </div>
                                {students.map((enrollment) => (
                                    <div key={enrollment.id} className="grid grid-cols-12 gap-4 items-center">
                                        <div className="col-span-6">
                                            {enrollment.student?.firstName} {enrollment.student?.lastName}
                                        </div>
                                        <div className="col-span-2">
                                            <Input
                                                type="number"
                                                min={0}
                                                max={10}
                                                value={grades[enrollment.id] ?? ''}
                                                onChange={(e) => handleScoreChange(enrollment.id, e.target.value)}
                                            />
                                        </div>
                                        <div className="col-span-4">
                                            <Input
                                                placeholder="Opcional..."
                                                value={comments[enrollment.id] || ''}
                                                onChange={(e) => setComments(prev => ({ ...prev, [enrollment.id]: e.target.value }))}
                                            />
                                        </div>
                                    </div>
                                ))}
                                <div className="pt-4 flex justify-end">
                                    <Button onClick={saveGrades} disabled={loading}>
                                        Guardar Notas
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
