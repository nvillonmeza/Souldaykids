'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
    Calendar, Search, Filter, 
    MoreHorizontal, Download, FileText, 
    TrendingUp, UserCheck, Clock, CheckCircle2,
    AtSign, Key, CreditCard, X,
    ChevronRight, Briefcase, Trash2,
    Eye,
    Phone
} from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function WebAppointmentsPage() {
    const [loading, setLoading] = useState(true)
    const [appointments, setAppointments] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const data = await fetch('/api-backoffice/web-admin/appointments').then(res => res.json())
                setAppointments(Array.isArray(data) ? data : (data.docs || []))
            } catch (error) {
                console.error('Error fetching appointments:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchAppointments()
    }, [])

    const filtered = appointments.filter(a => 
        a.parentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.childName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        Citas y Recorridos <Calendar className="h-8 w-8 text-emerald-600" />
                    </h1>
                    <p className="text-slate-500 mt-2 text-lg">Solicitudes de visitas guiadas para nuevos padres de familia.</p>
                </div>
            </div>

            <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
                <CardHeader className="p-10 border-b border-slate-50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input 
                                placeholder="Buscar por padre, niño o correo..." 
                                className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium text-lg"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" className="h-14 px-6 rounded-2xl border-slate-200 font-bold hover:bg-slate-50 transition-all">
                                <Filter className="mr-2 h-5 w-5" /> Filtros
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent border-slate-50">
                                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha Cita</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Hora</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Interesado</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Niño/Alulmno</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right pr-10">Estado</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="h-10 w-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                                            <p className="font-bold text-slate-400">Buscando citas...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Calendar className="h-12 w-12 text-slate-200" />
                                            <p className="font-bold text-slate-400">No hay citas programadas.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filtered.map((apt) => (
                                <TableRow key={apt.id} className="group hover:bg-slate-50/50 transition-all border-slate-50">
                                    <TableCell className="px-10 py-6">
                                        <p className="font-black text-slate-900 text-base">{apt.appointmentDate ? format(new Date(apt.appointmentDate), 'dd MMM yyyy', { locale: es }) : 'Por definir'}</p>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Recibido {format(new Date(apt.createdAt), 'dd/MM')}</p>
                                    </TableCell>
                                    <TableCell className="py-6 text-center">
                                        <div className="flex flex-col items-center">
                                            <Clock className="h-4 w-4 text-emerald-500 mb-1" />
                                            <p className="font-black text-slate-900">{apt.appointmentTime || '--:--'}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-6">
                                        <div>
                                            <p className="font-black text-slate-900 text-base">{apt.parentName}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Phone className="h-3 w-3 text-slate-400" />
                                                <p className="text-sm font-bold text-slate-400">{apt.phone}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xs uppercase">
                                                {apt.childAge ? `${apt.childAge}a` : '--'}
                                            </div>
                                            <p className="font-bold text-slate-600">{apt.childName || 'N/A'}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-6 text-right pr-10">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white hover:shadow-lg transition-all text-slate-400 hover:text-blue-600">
                                                <Eye className="h-5 w-5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white hover:shadow-lg transition-all text-slate-400 hover:text-emerald-600">
                                                <CheckCircle2 className="h-5 w-5" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
