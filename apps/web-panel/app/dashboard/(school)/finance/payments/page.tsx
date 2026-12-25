"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function PaymentsPage() {
    const [invoices, setInvoices] = useState<any[]>([])
    const [payments, setPayments] = useState<any[]>([])

    // Payment form
    const [selectedInvoiceId, setSelectedInvoiceId] = useState("")
    const [amount, setAmount] = useState("")
    const [method, setMethod] = useState("TRANSFER")
    const [loading, setLoading] = useState(false)

    const fetchData = async () => {
        try {
            const [iRes, pRes] = await Promise.all([
                api.get("/finance/invoices").catch(() => ({ data: [] })),
                api.get("/finance/payments").catch(() => ({ data: [] }))
            ])
            const invList = Array.isArray(iRes.data) ? iRes.data : []
            const payList = Array.isArray(pRes.data) ? pRes.data : []
            // Filter only pending/overdue invoices for the dropdown
            setInvoices(invList.filter((i: any) => i.status !== 'PAID'))
            setPayments(payList)
        } catch (error) {
            console.error(error)
            setInvoices([])
            setPayments([])
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const recordPayment = async () => {
        if (!selectedInvoiceId || !amount) return
        setLoading(true)
        try {
            await api.post("/finance/payments", {
                invoiceId: selectedInvoiceId,
                amount: Number(amount),
                method: method
            })
            setAmount("")
            setSelectedInvoiceId("")
            fetchData()
            alert("Pago registrado con éxito")
        } catch (error) {
            console.error(error)
            alert("Error al registrar pago")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Caja y Pagos</h2>

            <div className="grid gap-4 md:grid-cols-4">
                <Card className="md:col-span-1">
                    <CardHeader>
                        <CardTitle>Registrar Pago</CardTitle>
                        <CardDescription>Caja diaria.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Factura Pendiente</Label>
                            <Select onValueChange={setSelectedInvoiceId} value={selectedInvoiceId || undefined}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {invoices.map(inv => (
                                        <SelectItem key={inv.id} value={inv.id}>
                                            {inv.student?.firstName || 'Alumno'} - ${inv.balance}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Monto a Pagar</Label>
                            <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Método</Label>
                            <Select onValueChange={setMethod} value={method || undefined}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar..." />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TRANSFER">Transferencia</SelectItem>
                                    <SelectItem value="CASH">Efectivo</SelectItem>
                                    <SelectItem value="DEPOSIT">Depósito</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button className="w-full bg-green-600 hover:bg-green-700" onClick={recordPayment} disabled={loading || !selectedInvoiceId || !amount}>
                            Confirmar Pago
                        </Button>
                    </CardContent>
                </Card>

                <Card className="md:col-span-3">
                    <CardHeader>
                        <CardTitle>Pagos Recientes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4">
                            {payments.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-8">No hay pagos registrados.</p>
                            ) : (
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b text-left text-slate-500">
                                            <th className="py-2">Fecha</th>
                                            <th className="py-2">Estudiante</th>
                                            <th className="py-2">Monto</th>
                                            <th className="py-2">Método</th>
                                            <th className="py-2">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {payments.map((p) => (
                                            <tr key={p.id} className="border-b">
                                                <td className="py-3">{new Date(p.createdAt).toLocaleDateString()}</td>
                                                <td className="py-3">{p.invoice?.student?.firstName} {p.invoice?.student?.lastName}</td>
                                                <td className="py-3 font-medium text-green-600">${Number(p.amount).toFixed(2)}</td>
                                                <td className="py-3">{p.method}</td>
                                                <td className="py-3">
                                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                                                        {p.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
