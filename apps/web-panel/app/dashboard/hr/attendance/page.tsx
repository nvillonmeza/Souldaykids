'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
    Clock, Calendar, UserCheck, UserX, 
    Search, CheckCircle2, 
    LogIn, LogOut, ArrowUpRight,
    Loader2
} from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

export default function HrAttendancePage() {
    const [loading, setLoading] = useState(true)
    const [attendance, setAttendance] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [isUpdating, setIsUpdating] = useState<string | null>(null)

    const fetchData = async () => {
        setLoading(true)
        try {
            const staffRes = await api.get('/staff').catch(() => ({ data: [] }))
            const staffList = Array.isArray(staffRes.data) ? staffRes.data : []
            
            const attRes = await api.get('/staff/attendance/today').catch(() => ({ data: [] }))
            const attMap = new Map((Array.isArray(attRes.data) ? attRes.data : []).map((a: any) => [a.tenantUserId, a]))
            
            const processed = staffList.map((m: any) => {
                const record = attMap.get(m.id) as any
                return {
                    id: m.id,
                    name: m.user?.fullName || 'Colaborador',
                    email: m.user?.email || '---',
                    role: m.role || 'TEACHER',
                    in: record?.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '---',
                    out: record?.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '---',
                    status: record?.status || 'ABSENT'
                }
            })
            setAttendance(processed)
        } catch (err) {
            console.error('Error al cargar asistencia:', err)
            setAttendance([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleMarkAttendance = async (staffId: string, status: string) => {
        setIsUpdating(staffId)
        try {
            await api.post('/staff/attendance', {
                tenantUserId: staffId,
                status: status
            })
            await fetchData()
        } catch (err) {
            alert('Error al registrar asistencia')
        } finally {
            setIsUpdating(null)
        }
    }

    const getStatusTag = (status: string) => {
        switch (status) {
            case 'PRESENT':
                return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">Presente</Badge>
            case 'LATE':
                return <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold">Atraso</Badge>
            case 'PERMISSION':
                return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] font-bold">Permiso</Badge>
            default:
                return <Badge variant="outline" className="text-slate-400 border-slate-200 text-[10px] font-medium">Sin Registrar / Falta</Badge>
        }
    }

    const presentCount = attendance.filter(a => a.status === 'PRESENT').length
    const lateCount = attendance.filter(a => a.status === 'LATE').length
    const absentCount = attendance.filter(a => a.status === 'ABSENT').length

    const filtered = attendance.filter(a => {
        const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.email.toLowerCase().includes(searchTerm.toLowerCase())
        if (statusFilter === 'ALL') return matchesSearch
        return matchesSearch && a.status === statusFilter
    })

    return (
        <div className="space-y-6 animate-in fade-in duration-300 pb-16">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        Control de Asistencia & Puntualidad
                        <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                            Hoy, {new Date().toLocaleDateString('es-EC', { day: '2-digit', month: 'short' })}
                        </span>
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Registro diario de ingresos, salidas y novedades del personal de SoulDay Kids.
                    </p>
                </div>
            </div>

            {/* Quick Metrics Bar - Responsive */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Presentes Hoy</p>
                    <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-xl sm:text-2xl font-black text-slate-900">{presentCount}</p>
                        <span className="text-xs font-bold text-emerald-600 flex items-center"><ArrowUpRight className="h-3 w-3" /> Activas</span>
                    </div>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Atrasos</p>
                    <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-xl sm:text-2xl font-black text-amber-600">{lateCount}</p>
                        <span className="text-xs font-medium text-slate-400">Registrados</span>
                    </div>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Sin Registro</p>
                    <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-xl sm:text-2xl font-black text-rose-600">{absentCount}</p>
                        <span className="text-xs font-medium text-slate-400">Pendientes</span>
                    </div>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-3.5 sm:p-4 bg-slate-900 text-white">
                    <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Plantilla Total</p>
                    <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-xl sm:text-2xl font-black text-white">{attendance.length}</p>
                        <span className="text-xs font-bold text-emerald-400">Personal</span>
                    </div>
                </Card>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                        placeholder="Buscar por nombre o correo..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 pl-9 rounded-xl border-slate-200 bg-slate-50/50 text-sm focus:bg-white" 
                    />
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium w-full md:w-auto overflow-x-auto">
                    <button
                        onClick={() => setStatusFilter('ALL')}
                        className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${statusFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                    >
                        Todos ({attendance.length})
                    </button>
                    <button
                        onClick={() => setStatusFilter('PRESENT')}
                        className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${statusFilter === 'PRESENT' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                    >
                        Presentes ({presentCount})
                    </button>
                    <button
                        onClick={() => setStatusFilter('ABSENT')}
                        className={`px-3 py-1.5 rounded-lg transition-all shrink-0 ${statusFilter === 'ABSENT' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                    >
                        Sin Registro ({absentCount})
                    </button>
                </div>
            </div>

            {/* Attendance Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm font-medium text-slate-500 mt-2">Cargando registros de jornada...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 p-8">
                    <Clock className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-700">Sin registros que coincidan</h3>
                    <p className="text-xs text-slate-400 mt-1">No se encontraron colaboradoras para el filtro seleccionado.</p>
                </div>
            ) : (
                <>
                    {/* MOBILE VIEW (< md): Tarjetas compactas adaptativas 100% responsivas */}
                    <div className="block md:hidden space-y-3">
                        {filtered.map((row) => {
                            const initial = row.name.charAt(0).toUpperCase()
                            const loadingRow = isUpdating === row.id

                            return (
                                <Card key={row.id} className="rounded-2xl border border-slate-100 shadow-xs bg-white overflow-hidden p-4 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shrink-0">
                                                {initial}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 text-sm leading-tight truncate">{row.name}</p>
                                                <p className="text-xs text-slate-400 truncate mt-0.5">{row.email}</p>
                                            </div>
                                        </div>
                                        <div>{getStatusTag(row.status)}</div>
                                    </div>

                                    <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 grid grid-cols-2 gap-2 text-center text-xs">
                                        <div>
                                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Hora Entrada</span>
                                            <span className="font-bold text-slate-800">{row.in}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Hora Salida</span>
                                            <span className="font-bold text-slate-800">{row.out}</span>
                                        </div>
                                    </div>

                                    <div>
                                        {row.status === 'ABSENT' ? (
                                            <Button 
                                                size="sm"
                                                disabled={loadingRow}
                                                onClick={() => handleMarkAttendance(row.id, 'PRESENT')}
                                                className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                                            >
                                                {loadingRow ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <LogIn className="h-3.5 w-3.5 mr-1.5" />}
                                                Marcar Entrada
                                            </Button>
                                        ) : (
                                            <Button 
                                                size="sm"
                                                variant="outline"
                                                disabled={loadingRow}
                                                onClick={() => handleMarkAttendance(row.id, 'PRESENT')}
                                                className="w-full h-9 rounded-xl text-slate-700 hover:bg-slate-50 text-xs font-semibold border-slate-200"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                                                Actualizar Marcación
                                            </Button>
                                        )}
                                    </div>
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
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-center">Hora Entrada</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-center">Hora Salida</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-center">Estado</TableHead>
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Acción Rápida</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filtered.map((row) => {
                                            const initial = row.name.charAt(0).toUpperCase()
                                            const loadingRow = isUpdating === row.id

                                            return (
                                                <TableRow key={row.id} className="border-slate-50 hover:bg-slate-50/50">
                                                    <TableCell className="py-3 px-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-9 w-9 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                                                                {initial}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-900 text-sm leading-none">{row.name}</p>
                                                                <p className="text-xs text-slate-400 mt-1">{row.email}</p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-center font-bold text-slate-700 text-xs">
                                                        {row.in}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-center font-bold text-slate-700 text-xs">
                                                        {row.out}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-center">
                                                        {getStatusTag(row.status)}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-right">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {row.status === 'ABSENT' ? (
                                                                <Button 
                                                                    size="sm"
                                                                    disabled={loadingRow}
                                                                    onClick={() => handleMarkAttendance(row.id, 'PRESENT')}
                                                                    className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                                                                >
                                                                    {loadingRow ? <Loader2 className="h-3 w-3 animate-spin" /> : <LogIn className="h-3.5 w-3.5 mr-1" />}
                                                                    Marcar Entrada
                                                                </Button>
                                                            ) : (
                                                                <Button 
                                                                    size="sm"
                                                                    variant="outline"
                                                                    disabled={loadingRow}
                                                                    onClick={() => handleMarkAttendance(row.id, 'PRESENT')}
                                                                    className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-50 text-xs font-semibold"
                                                                >
                                                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" />
                                                                    Actualizar
                                                                </Button>
                                                            )}
                                                        </div>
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
        </div>
    )
}
