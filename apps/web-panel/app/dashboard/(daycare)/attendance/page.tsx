"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import api from "@/lib/api"
import { Check, X, Clock, AlertCircle } from "lucide-react"

export default function AttendancePage() {
    const [courses, setCourses] = useState<any[]>([])
    const [selectedCourse, setSelectedCourse] = useState<string>("")
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0] ?? "")
    const [enrollments, setEnrollments] = useState<any[]>([])
    const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchCourses()
    }, [])

    useEffect(() => {
        if (selectedCourse) {
            fetchEnrollments()
            fetchExistingAttendance()
        }
    }, [selectedCourse, selectedDate])

    const fetchCourses = async () => {
        try {
            const res = await api.get("/courses")
            setCourses(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    const fetchEnrollments = async () => {
        try {
            const res = await api.get(`/enrollments?courseId=${selectedCourse}`)
            const enrolls = res.data
            setEnrollments(enrolls)

            // Initialize records with default present status
            const defaultRecords = enrolls.map((enrollment: any) => ({
                studentId: enrollment.student.id,
                studentName: `${enrollment.student.firstName} ${enrollment.student.lastName}`,
                status: 'PRESENT' as any,
                notes: '',
                arrivedAt: ''
            }))
            setAttendanceRecords(defaultRecords)
        } catch (error) {
            console.error(error)
        }
    }

    const fetchExistingAttendance = async () => {
        try {
            const res = await api.get(`/attendance/course/${selectedCourse}?date=${selectedDate}`)
            if (res.data && res.data.length > 0) {
                const existingRecords = res.data.map((record: any) => ({
                    studentId: record.student.id,
                    studentName: `${record.student.firstName} ${record.student.lastName}`,
                    status: record.status,
                    notes: record.notes || '',
                    arrivedAt: record.arrivedAt || ''
                }))
                setAttendanceRecords(existingRecords)
            }
        } catch (error) {
            console.error(error)
        }
    }

    const updateRecord = (studentId: string, field: string, value: any) => {
        setAttendanceRecords(prev =>
            prev.map(record =>
                record.studentId === studentId
                    ? { ...record, [field]: value }
                    : record
            )
        )
    }

    const handleSave = async () => {
        if (!selectedCourse || !selectedDate) {
            alert("Seleccione un curso y fecha")
            return
        }

        setLoading(true)
        try {
            await api.post('/attendance/bulk', {
                courseId: selectedCourse,
                date: selectedDate,
                records: attendanceRecords.map(r => ({
                    studentId: r.studentId,
                    status: r.status,
                    notes: r.notes,
                    arrivedAt: r.arrivedAt
                }))
            })
            alert("Asistencia guardada correctamente")
        } catch (error) {
            console.error(error)
            alert("Error al guardar la asistencia")
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status: string) => {
        const badges: any = {
            PRESENT: { icon: Check, color: "text-green-600 bg-green-50", label: "Presente" },
            ABSENT: { icon: X, color: "text-red-600 bg-red-50", label: "Ausente" },
            LATE: { icon: Clock, color: "text-yellow-600 bg-yellow-50", label: "Tardanza" },
            EXCUSED: { icon: AlertCircle, color: "text-blue-600 bg-blue-50", label: "Justificado" }
        }
        return badges[status] || badges.PRESENT
    }

    const stats = {
        total: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.status === 'PRESENT').length,
        absent: attendanceRecords.filter(r => r.status === 'ABSENT').length,
        late: attendanceRecords.filter(r => r.status === 'LATE').length,
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Control de Asistencia</h2>
                <p className="text-muted-foreground">Registra la asistencia diaria de tus estudiantes</p>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Seleccionar Curso y Fecha</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Curso</Label>
                            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccione un curso..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {courses.map(course => (
                                        <SelectItem key={course.id} value={course.id}>
                                            {course.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Fecha</Label>
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {selectedCourse && (
                <>
                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold">{stats.total}</div>
                                <p className="text-xs text-muted-foreground">Total Estudiantes</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-green-600">{stats.present}</div>
                                <p className="text-xs text-muted-foreground">Presentes</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
                                <p className="text-xs text-muted-foreground">Ausentes</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-2xl font-bold text-yellow-600">{stats.late}</div>
                                <p className="text-xs text-muted-foreground">Tardanzas</p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Attendance Table */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Registro de Asistencia</CardTitle>
                                <CardDescription>Marque el estado de cada estudiante</CardDescription>
                            </div>
                            <Button onClick={handleSave} disabled={loading}>
                                {loading ? "Guardando..." : "Guardar Asistencia"}
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Estudiante</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead>Hora Llegada (si tardanza)</TableHead>
                                        <TableHead>Observaciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {attendanceRecords.map((record) => {
                                        const badge = getStatusBadge(record.status)
                                        return (
                                            <TableRow key={record.studentId}>
                                                <TableCell className="font-medium">{record.studentName}</TableCell>
                                                <TableCell>
                                                    <Select
                                                        value={record.status}
                                                        onValueChange={(v) => updateRecord(record.studentId, 'status', v)}
                                                    >
                                                        <SelectTrigger className="w-40">
                                                            <div className="flex items-center gap-2">
                                                                <badge.icon className="h-4 w-4" />
                                                                <SelectValue />
                                                            </div>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="PRESENT">Presente</SelectItem>
                                                            <SelectItem value="ABSENT">Ausente</SelectItem>
                                                            <SelectItem value="LATE">Tardanza</SelectItem>
                                                            <SelectItem value="EXCUSED">Justificado</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        type="time"
                                                        value={record.arrivedAt}
                                                        onChange={(e) => updateRecord(record.studentId, 'arrivedAt', e.target.value)}
                                                        disabled={record.status !== 'LATE'}
                                                        className="w-32"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        placeholder="Notas..."
                                                        value={record.notes}
                                                        onChange={(e) => updateRecord(record.studentId, 'notes', e.target.value)}
                                                        className="w-full"
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    )
}
