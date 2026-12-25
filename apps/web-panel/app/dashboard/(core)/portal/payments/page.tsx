"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"

export default function StudentPaymentsPage() {
    const [invoices, setInvoices] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchInvoices = async () => {
        try {
            // Assuming we added /finance/my-invoices or similar
            const res = await api.get("/finance/invoices") // For now, leveraging the general one (needs role filter backend)
            setInvoices(res.data)
        } catch (error) {
            console.error("Error fetching invoices", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchInvoices()
    }, [])

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold tracking-tight">Estado de Cuenta</h2>
            <Card>
                <CardHeader>
                    <CardTitle>Mis Facturas y Pagos</CardTitle>
                    <CardDescription>Consulta tus deudas pendientes y pagos realizados.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <p>Cargando información financiera...</p>
                    ) : invoices.length === 0 ? (
                        <p className="text-muted-foreground">No se encontraron registros de facturación.</p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Descripción</TableHead>
                                    <TableHead>Fecha Vencimiento</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-right">Saldo Pendiente</TableHead>
                                    <TableHead>Estado</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {invoices.map((inv) => (
                                    <TableRow key={inv.id}>
                                        <TableCell>{inv.description || "Cobro Académico"}</TableCell>
                                        <TableCell>
                                            {inv.dueDate ? format(new Date(inv.dueDate), "dd/MM/yyyy") : "-"}
                                        </TableCell>
                                        <TableCell className="text-right">${Number(inv.totalAmount).toFixed(2)}</TableCell>
                                        <TableCell className="text-right font-bold text-red-600">
                                            ${Number(inv.balance).toFixed(2)}
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${inv.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {inv.status === 'PAID' ? 'Pagado' : 'Pendiente'}
                                            </span>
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
