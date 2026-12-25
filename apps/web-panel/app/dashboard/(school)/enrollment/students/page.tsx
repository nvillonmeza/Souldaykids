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
import { Baby, UserCheck } from 'lucide-react'

const studentSchema = z.object({
    firstName: z.string().min(2, "Nombre requerido"),
    lastName: z.string().min(2, "Apellido requerido"),
    identification: z.string().min(5, "Identificación inválida"),
    gender: z.string(),
    dateOfBirth: z.string(),
    address: z.string().optional(),
    // Datos del Representante
    guardianEmail: z.string().email("Email inválido"),
    guardianFirstName: z.string().min(2, "Nombre requerido"),
    guardianLastName: z.string().min(2, "Apellido requerido"),
    guardianIdentification: z.string().min(5, "Identificación requerida"),
    guardianPhone: z.string().min(7, "Teléfono requerido"),
})

export default function StudentsPage() {
    const [students, setStudents] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const form = useForm<any>({
        resolver: zodResolver(studentSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            identification: "",
            gender: "M",
            dateOfBirth: "",
            address: "",
            guardianEmail: "",
            guardianFirstName: "",
            guardianLastName: "",
            guardianIdentification: "",
            guardianPhone: "",
        },
    })

    const fetchStudents = async () => {
        try {
            const res = await api.get("/students")
            setStudents(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        fetchStudents()
    }, [])

    const onSubmit = async (values: any) => {
        setLoading(true)
        try {
            await api.post("/students", values)
            form.reset()
            fetchStudents()
        } catch (error) {
            console.error("Error creating student", error)
            alert("Error al registrar niño")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Directorio de Alumnos</h1>
                <p className="text-slate-500 mt-1">Listado integrado con asignación de salas y responsables.</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                <Card className="lg:col-span-2 border-none shadow-2xl shadow-slate-200/50 rounded-3xl overflow-hidden bg-white">
                    <CardHeader className="bg-slate-50/50 border-b p-8">
                        <CardTitle className="text-2xl font-bold text-slate-800">Niños Registrados</CardTitle>
                        <CardDescription>Información sobre sala y maestra responsable.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {students.length === 0 ? (
                            <div className="p-12 text-center text-slate-400">No hay niños registrados todavía.</div>
                        ) : (
                            <div className="divide-y divide-slate-50">
                                {students.map((stu: any) => {
                                    const enrollment = stu.enrollments?.[0]
                                    const roomName = enrollment?.course?.name || "Sin asignar"
                                    const teacherName = enrollment?.course?.responsibleTeacher || "Sin maestra"

                                    return (
                                        <div key={stu.id} className="p-8 flex items-center justify-between hover:bg-slate-50/50 transition-colors group">
                                            <div className="flex items-center gap-6">
                                                <div className="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                                                    <Baby className="h-8 w-8" />
                                                </div>
                                                <div>
                                                    <h3 className="font-black text-xl text-slate-900">{stu.firstName} {stu.lastName}</h3>
                                                    <div className="flex gap-4 mt-1">
                                                        <div className="flex items-center gap-1.5">
                                                            <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                            <span className="text-xs font-bold text-slate-500">Sala: {roomName}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <UserCheck className="h-3 w-3 text-primary" />
                                                            <span className="text-xs font-bold text-slate-500">Responsable: {teacherName}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button variant="ghost" className="rounded-xl font-bold text-slate-400 hover:text-primary" onClick={() => window.location.href = `/dashboard/enrollment/students/${stu.id}`}>
                                                Ficha Completa
                                            </Button>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-3xl bg-white overflow-hidden">
                    <div className="h-2 bg-primary" />
                    <CardHeader className="p-8 border-b border-slate-50">
                        <CardTitle className="text-xl font-bold text-slate-800">Registro Rápido</CardTitle>
                        <CardDescription>Datos básicos del nuevo ingreso.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="firstName"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel className="font-bold text-slate-600">Nombres</FormLabel>
                                            <FormControl>
                                                <Input className="rounded-xl h-12 border-slate-100" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lastName"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel className="font-bold text-slate-600">Apellidos</FormLabel>
                                            <FormControl>
                                                <Input className="rounded-xl h-12 border-slate-100" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="identification"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel className="font-bold text-slate-600">Cédula / Pasaporte</FormLabel>
                                            <FormControl>
                                                <Input className="rounded-xl h-12 border-slate-100" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="gender"
                                        render={({ field }: { field: any }) => (
                                            <FormItem>
                                                <FormLabel className="font-bold text-slate-600">Género</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="rounded-xl h-12 border-slate-100">
                                                            <SelectValue placeholder="G" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="M">Masculino</SelectItem>
                                                        <SelectItem value="F">Femenino</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="dateOfBirth"
                                        render={({ field }: { field: any }) => (
                                            <FormItem>
                                                <FormLabel className="font-bold text-slate-600">Nacimiento</FormLabel>
                                                <FormControl>
                                                    <Input type="date" className="rounded-xl h-12 border-slate-100" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-4">Información del Representante</h4>
                                    <div className="space-y-4">
                                        <FormField
                                            control={form.control}
                                            name="guardianEmail"
                                            render={({ field }: { field: any }) => (
                                                <FormItem>
                                                    <FormLabel className="text-xs font-bold text-slate-500">Email (Credenciales App)</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="correo@ejemplo.com" className="rounded-xl border-slate-100 italic" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="guardianFirstName"
                                                render={({ field }: { field: any }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs font-bold text-slate-500">Nombres Representante</FormLabel>
                                                        <FormControl>
                                                            <Input className="rounded-xl border-slate-100" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="guardianLastName"
                                                render={({ field }: { field: any }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs font-bold text-slate-500">Apellidos Representante</FormLabel>
                                                        <FormControl>
                                                            <Input className="rounded-xl border-slate-100" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="guardianIdentification"
                                                render={({ field }: { field: any }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs font-bold text-slate-500">Cédula Repr.</FormLabel>
                                                        <FormControl>
                                                            <Input className="rounded-xl border-slate-100" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="guardianPhone"
                                                render={({ field }: { field: any }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-xs font-bold text-slate-500">Teléfono Repr.</FormLabel>
                                                        <FormControl>
                                                            <Input className="rounded-xl border-slate-100" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Button type="submit" className="w-full h-14 rounded-2xl bg-slate-900 font-black text-white shadow-xl hover:scale-105 transition-all mt-4" disabled={loading}>
                                    {loading ? "Generando Credenciales..." : "Finalizar Inscripción y Enviar Accesos"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
