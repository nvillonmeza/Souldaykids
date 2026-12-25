"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function StudentGradesPage() {
    const [grades, setGrades] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchGrades = async () => {
        try {
            // In a real scenario, this would not take a studentId, but would infer it from context
            // But we'll fetch all grades for the current student.
            const res = await api.get("/grades/my-grades")
            setGrades(res.data)
        } catch (error) {
            console.error("Error fetching grades", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchGrades()
    }, [])

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Mis Calificaciones</h2>
            <Card>
                <CardHeader>
                    <CardTitle>Reporte de Notas</CardTitle>
                    <CardDescription>Visualiza tu progreso académico por materia.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p>Cargando calificaciones...</p>
                    ) : grades.length === 0 ? (
                        <p className="text-muted-foreground">Aún no se han registrado calificaciones.</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Materia</TableHead>
                                    <TableHead>Término (Parcial)</TableHead>
                                    <TableHead className="text-right">Calificación</TableHead>
                                    <TableHead>Observaciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {grades.map((grade) => (
                                    <TableRow key={grade.id}>
                                        <TableCell className="font-medium">{grade.courseSubject?.subject?.name}</TableCell>
                                        <TableCell>{grade.term}</TableCell>
                                        <TableCell className="text-right font-bold text-lg">
                                            {grade.score.toFixed(2)}
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground italic">
                                            {grade.comments || "-"}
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
