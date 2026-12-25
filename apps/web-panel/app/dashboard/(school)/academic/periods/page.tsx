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
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"


// DTO similar al del Backend
const periodSchema = z.object({
    name: z.string().min(3, "El nombre es muy corto"),
    startDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Fecha inválida"),
    endDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Fecha inválida"),
    type: z.enum(["ANNUAL", "SEMESTER", "TRIMESTER", "MONTHLY"]),
})

export default function AtomicPeriodsPage() {
    const [periods, setPeriods] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    // Form
    const form = useForm<z.infer<typeof periodSchema>>({
        resolver: zodResolver(periodSchema),
        defaultValues: {
            name: "",
            startDate: "",
            endDate: "",
            type: "ANNUAL",
        },
    })

    const fetchPeriods = async () => {
        try {
            const res = await api.get("/academic-periods")
            setPeriods(res.data)
        } catch (error) {
            console.error("Error fetching periods", error)
        }
    }

    useEffect(() => {
        fetchPeriods()
    }, [])

    const onSubmit = async (values: z.infer<typeof periodSchema>) => {
        setLoading(true)
        try {
            await api.post("/academic-periods", values)
            form.reset()
            fetchPeriods() // Recargar lista
            alert("Periodo creado con éxito")
        } catch (error: any) {
            console.error("Error creating period", error)
            alert(error.response?.data?.message || "Error al crear periodo")
        } finally {
            setLoading(false)
        }

    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Periodos Académicos</h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Lista de Periodos Existentes */}
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Listado</CardTitle>
                        <CardDescription>Periodos registrados en el sistema.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {periods.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No hay periodos registrados.</p>
                        ) : (
                            <ul className="space-y-4">
                                {periods.map((period) => (
                                    <li key={period.id} className="flex justify-between items-center border-b pb-2">
                                        <div>
                                            <p className="font-medium">{period.name}</p>
                                            <p className="text-sm text-slate-500">
                                                <span suppressHydrationWarning>
                                                    {period.startDate ? new Date(period.startDate).toLocaleDateString('es-EC') : ''} - {period.endDate ? new Date(period.endDate).toLocaleDateString('es-EC') : ''}
                                                </span>
                                            </p>
                                        </div>
                                        <div className="badge border px-2 py-1 rounded text-xs bg-slate-100">
                                            {period.type}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                {/* Formulario de Creación */}
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Nuevo Periodo</CardTitle>
                        <CardDescription>Abre un nuevo ciclo académico.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: Año Lectivo 2026-2027" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="startDate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Inicio</FormLabel>
                                                <FormControl>
                                                    <Input type="date" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="endDate"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Fin</FormLabel>
                                                <FormControl>
                                                    <Input type="date" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Periodo</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="ANNUAL">Anual</SelectItem>
                                                    <SelectItem value="SEMESTER">Semestral</SelectItem>
                                                    <SelectItem value="TRIMESTER">Trimestral</SelectItem>
                                                    <SelectItem value="MONTHLY">Mensual</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <Button type="submit" className="w-full bg-primary" disabled={loading}>
                                    {loading ? "Guardando..." : "Crear Periodo"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
