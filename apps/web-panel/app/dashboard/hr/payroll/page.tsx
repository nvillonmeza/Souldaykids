'use client'

import { useEffect, useState, useMemo } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
    CreditCard, Calendar, Download, 
    FileText, Search, Eye, DollarSign,
    ArrowDownRight, X, Printer, UserCircle,
    Loader2, Users
} from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

export default function HrPayrollPage() {
    const [loading, setLoading] = useState(true)
    const [staff, setStaff] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedEmployee, setSelectedEmployee] = useState<any>(null)

    const fetchData = async () => {
        setLoading(true)
        try {
            const res = await api.get('/staff').catch(() => ({ data: [] }))
            setStaff(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            console.error('Error al cargar nómina:', err)
            setStaff([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const netSalaryRolls = useMemo(() => {
        return staff.map(m => {
            const rawSalary = m.staffProfile?.salary
            const base = (rawSalary !== undefined && rawSalary !== null && rawSalary !== '') ? parseFloat(rawSalary) : 460
            const validBase = isNaN(base) ? 0 : base
            const iess = validBase * 0.0945
            const net = validBase - iess
            return {
                id: m.id,
                name: m.user?.fullName || 'Colaborador',
                email: m.user?.email || '---',
                role: m.role || 'TEACHER',
                base: validBase,
                iess,
                net,
                identification: m.staffProfile?.identification || '---',
                contractType: m.staffProfile?.contractType || 'INDEFINIDO'
            }
        }).filter(r => {
            const q = searchTerm.toLowerCase()
            return r.name.toLowerCase().includes(q) || r.identification.toLowerCase().includes(q)
        })
    }, [staff, searchTerm])

    const totalNomina = useMemo(() => {
        return netSalaryRolls.reduce((acc, r) => acc + r.base, 0)
    }, [netSalaryRolls])

    const totalIess = useMemo(() => {
        return netSalaryRolls.reduce((acc, r) => acc + r.iess, 0)
    }, [netSalaryRolls])

    const totalNeto = useMemo(() => {
        return totalNomina - totalIess
    }, [totalNomina, totalIess])

    return (
        <div className="space-y-6 animate-in fade-in duration-300 pb-16">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        Nómina & Roles de Pago
                        <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                            Ciclo {new Date().toLocaleDateString('es-EC', { month: 'short', year: 'numeric' })}
                        </span>
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Cálculo de haberes, aporte patronal/personal IESS (9.45%) y emisión de roles individuales.
                    </p>
                </div>
            </div>

            {/* Quick Metrics Bar - Responsive */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Nómina Bruta</p>
                    <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                        ${totalNomina.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Aportes IESS (9.45%)</p>
                    <p className="text-xl sm:text-2xl font-black text-rose-600 mt-1">
                        -${totalIess.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Neto a Liquidar</p>
                    <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
                        ${totalNeto.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-slate-900 text-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Colaboradores</p>
                    <p className="text-xl sm:text-2xl font-black text-white mt-1">{netSalaryRolls.length}</p>
                </Card>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-sm">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                        placeholder="Buscar por colaborador o C.I...." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 pl-9 rounded-xl border-slate-200 bg-slate-50/50 text-sm focus:bg-white" 
                    />
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm font-medium text-slate-500 mt-2">Cargando nómina y roles...</p>
                </div>
            ) : netSalaryRolls.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 p-8">
                    <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-700">Sin colaboradores encontrados</h3>
                    <p className="text-xs text-slate-400 mt-1">No se encontraron registros de colaboradores para este ciclo.</p>
                </div>
            ) : (
                <>
                    {/* MOBILE VIEW (< md): Tarjetas compactas adaptativas 100% responsivas sin scroll horizontal */}
                    <div className="block md:hidden space-y-3">
                        {netSalaryRolls.map((row) => {
                            const initial = row.name.charAt(0).toUpperCase()

                            return (
                                <Card key={row.id} className="rounded-2xl border border-slate-100 shadow-xs bg-white overflow-hidden p-4 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shrink-0">
                                                {initial}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 text-sm leading-tight truncate">{row.name}</p>
                                                <p className="text-xs text-slate-400 truncate mt-0.5">C.I.: {row.identification}</p>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="text-[10px] uppercase font-bold text-slate-600 border-slate-200 shrink-0">
                                            {row.role}
                                        </Badge>
                                    </div>

                                    {/* Breakdown Box */}
                                    <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 grid grid-cols-3 gap-2 text-center">
                                        <div>
                                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Sueldo Base</span>
                                            <span className="font-bold text-slate-800 text-xs">${row.base.toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">IESS (9.45%)</span>
                                            <span className="font-bold text-rose-600 text-xs">-${row.iess.toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-emerald-700 uppercase font-bold block">Neto Liquidado</span>
                                            <span className="font-black text-emerald-700 text-sm">${row.net.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    <Button 
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setSelectedEmployee(row)}
                                        className="w-full h-9 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 border-slate-200"
                                    >
                                        <FileText className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                                        Ver Rol de Pago Completo
                                    </Button>
                                </Card>
                            )
                        })}
                    </div>

                    {/* DESKTOP VIEW (>= md): Tabla compacta */}
                    <div className="hidden md:block">
                        <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader className="bg-slate-50/75">
                                        <TableRow className="border-slate-100">
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Colaborador</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Sueldo Base</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Aporte IESS (9.45%)</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Neto a Recibir</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Rol de Pago</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {netSalaryRolls.map((row) => {
                                            const initial = row.name.charAt(0).toUpperCase()

                                            return (
                                                <TableRow key={row.id} className="border-slate-50 hover:bg-slate-50/50">
                                                    <TableCell className="py-3 px-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-9 w-9 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                                                                {initial}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-900 text-sm leading-none">{row.name}</p>
                                                                <p className="text-xs text-slate-400 mt-1">C.I.: {row.identification}</p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 font-semibold text-slate-800 text-sm">
                                                        ${row.base.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-sm text-rose-600 font-semibold">
                                                        -${row.iess.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 font-bold text-emerald-700 text-base">
                                                        ${row.net.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-right">
                                                        <Button 
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => setSelectedEmployee(row)}
                                                            className="h-8 px-3 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900"
                                                        >
                                                            <FileText className="h-3.5 w-3.5 mr-1 text-slate-500" />
                                                            Ver Rol
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </Card>
                    </div>
                </>
            )}

            {/* Modal: Rol de Pago Individual */}
            {selectedEmployee && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                            <div>
                                <h3 className="font-bold text-slate-900 text-base leading-tight">Rol de Pago Individual</h3>
                                <p className="text-xs text-slate-400">SoulDay Kids • Ciclo Mensual</p>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setSelectedEmployee(null)}
                                className="h-8 w-8 p-0 rounded-full text-slate-400 hover:text-slate-700"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-sm">
                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1">
                                <p className="font-bold text-slate-900 text-base">{selectedEmployee.name}</p>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                                    <span>C.I.: {selectedEmployee.identification}</span>
                                    <span>•</span>
                                    <span>Cargo: {selectedEmployee.role}</span>
                                    <span>•</span>
                                    <span>Contrato: {selectedEmployee.contractType}</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Detalle de Haberes y Deducciones</p>
                                <div className="space-y-2 text-xs">
                                    <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                                        <span className="text-slate-600 font-medium">Sueldo Base Unificado</span>
                                        <span className="font-bold text-slate-900 text-sm">${selectedEmployee.base.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 rounded-xl bg-rose-50/50 border border-rose-100 text-rose-700">
                                        <span className="font-medium">Aporte Personal IESS (9.45%)</span>
                                        <span className="font-bold text-sm">-${selectedEmployee.iess.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Neto a Liquidar</p>
                                    <p className="text-xs text-emerald-600">Transferencia / Cheque</p>
                                </div>
                                <p className="text-2xl font-black text-emerald-700">${selectedEmployee.net.toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => window.print()}
                                className="rounded-xl px-4 text-xs font-semibold"
                            >
                                <Printer className="h-3.5 w-3.5 mr-1.5" /> Imprimir
                            </Button>
                            <Button 
                                size="sm" 
                                onClick={() => setSelectedEmployee(null)}
                                className="rounded-xl px-4 text-xs bg-slate-900 text-white"
                            >
                                Cerrar
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
