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
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const feeSchema = z.object({
    name: z.string().min(3, "Nombre muy corto"),
    amount: z.string().refine((val) => !isNaN(Number(val)), "Monto inválido"),
    type: z.enum(["ONE_TIME", "RECURRING"]),
    dueDay: z.string().optional(),
})

export default function FeesPage() {
    const [fees, setFees] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const form = useForm<any>({
        resolver: zodResolver(feeSchema),
        defaultValues: {
            name: "",
            amount: "",
            type: "RECURRING",
            dueDay: "5",
        },
    })

    const fetchFees = async () => {
        try {
            const res = await api.get("/finance/fees")
            setFees(Array.isArray(res.data) ? res.data : [])
        } catch (error) {
            console.error(error)
            setFees([])
        }
    }

    useEffect(() => {
        fetchFees()
    }, [])

    const onSubmit = async (values: any) => {
        setLoading(true)
        try {
            const payload = {
                ...values,
                amount: Number(values.amount),
                dueDay: values.dueDay ? Number(values.dueDay) : undefined
            }
            await api.post("/finance/fees", payload)
            form.reset()
            fetchFees()
        } catch (error) {
            console.error(error)
            alert("Error al crear tarifa")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Gestión de Tarifas</h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="col-span-1 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Tarifas Configuradas</CardTitle>
                        <CardDescription>Pensiones, matrículas y otros cobros.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {fees.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No hay tarifas configuradas.</p>
                        ) : (
                            <div className="grid gap-4">
                                {fees.map((fee) => (
                                    <div key={fee.id} className="flex justify-between items-center p-4 border rounded">
                                        <div>
                                            <p className="font-medium">{fee.name}</p>
                                            <p className="text-sm text-slate-500">{fee.type === 'RECURRING' ? 'Recurrente' : 'Pago Único'}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-lg">${Number(fee.amount).toFixed(2)}</p>
                                            <p className="text-xs text-slate-400">Vence día: {fee.dueDay || 'N/A'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Nueva Tarifa</CardTitle>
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
                                                <Input placeholder="Ej: Pensión Marzo" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="amount"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Monto ($)</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.01" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="type"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar..." />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="RECURRING">Recurrente (Mensual)</SelectItem>
                                                    <SelectItem value="ONE_TIME">Pago Único</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="dueDay"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Día de Vencimiento</FormLabel>
                                            <FormControl>
                                                <Input type="number" min="1" max="31" {...field} />
                                            </FormControl>
                                            <FormDescription>Día del mes límite para pago.</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? "Guardando..." : "Crear Tarifa"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
