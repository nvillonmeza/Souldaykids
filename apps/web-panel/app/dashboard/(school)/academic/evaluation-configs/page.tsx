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
    FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const configSchema = z.object({
    name: z.string().min(3, "El nombre es muy corto"),
    minGrade: z.string().refine((val) => !isNaN(Number(val)), "Debe ser un número"),
    maxGrade: z.string().refine((val) => !isNaN(Number(val)), "Debe ser un número"),
    passingGrade: z.string().refine((val) => !isNaN(Number(val)), "Debe ser un número"),
})

export default function EvaluationConfigsPage() {
    const [configs, setConfigs] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    type ConfigFormValues = z.infer<typeof configSchema>

    const form = useForm<ConfigFormValues>({
        resolver: zodResolver(configSchema),
        defaultValues: {
            name: "",
            minGrade: "0",
            maxGrade: "10",
            passingGrade: "7",
        },
    })

    const fetchConfigs = async () => {
        try {
            const res = await api.get("/evaluation-configs")
            setConfigs(res.data)
        } catch (error) {
            console.error("Error fetching configs", error)
        }
    }

    useEffect(() => {
        fetchConfigs()
    }, [])

    const onSubmit = async (values: ConfigFormValues) => {
        setLoading(true)
        try {
            // Construct JSON payload for backend
            const payload = {
                name: values.name,
                gradingScale: {
                    min: Number(values.minGrade),
                    max: Number(values.maxGrade),
                    passing: Number(values.passingGrade)
                }
            }
            await api.post("/evaluation-configs", payload)
            form.reset()
            fetchConfigs()
        } catch (error) {
            console.error("Error creating config", error)
            alert("Error al crear configuración")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Escalas de Calificación</h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Listado</CardTitle>
                        <CardDescription>Escalas definidas (K12, Cuantitativa, etc).</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {configs.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No hay escalas registradas.</p>
                        ) : (
                            <ul className="space-y-4">
                                {configs.map((config) => (
                                    <li key={config.id} className="flex justify-between items-center border-b pb-2">
                                        <div>
                                            <p className="font-medium">{config.name}</p>
                                            <p className="text-xs text-slate-500">
                                                Min: {config.gradingScale.min} | Max: {config.gradingScale.max} | Aprueba: {config.gradingScale.passing}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Nueva Escala</CardTitle>
                        <CardDescription>Define las reglas de evaluación.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre Ref.</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: Escala Regular (0-10)" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-3 gap-2">
                                    <FormField
                                        control={form.control}
                                        name="minGrade"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mínima</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="maxGrade"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Máxima</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="passingGrade"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Aprueba con</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <Button type="submit" disabled={loading}>
                                    {loading ? "Guardando..." : "Crear Escala"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
