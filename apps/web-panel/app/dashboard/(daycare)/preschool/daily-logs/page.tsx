"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Utensils, Baby, Heart, Smile, LogIn, LogOut, Calendar, Search, Clock, User, Trash2, Image as ImageIcon, Activity, RotateCcw } from "lucide-react"
import api from "@/lib/api"

export default function DailyLogsPage() {
    const [logs, setLogs] = useState<any[]>([])
    const [selectedDate, setSelectedDate] = useState<string>("")
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [showAll, setShowAll] = useState(false)
    const [currentUser, setCurrentUser] = useState<any>(null)

    useEffect(() => {
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser))
        }
    }, [])

    const role = currentUser?.role?.toUpperCase() || ''
    const isAdmin = role === 'ADMIN' || role === 'OWNER' || role === 'ADMINISTRATOR'

    const fetchLogs = async () => {
        setLoading(true)
        try {
            // Si hay fecha seleccionada, filtra por fecha. Si no, carga los más recientes.
            const url = selectedDate ? `/daily-logs/date/${selectedDate}` : '/daily-logs'
            const res = await api.get(url)
            setLogs(res.data || [])
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchLogs()
    }, [selectedDate])

    const getLogIcon = (type: string) => {
        const icons: any = {
            FOOD: Utensils,
            NAP: Baby,
            DIAPER: Heart,
            MOOD: Smile,
            HEALTH: Activity,
            ENTRY: LogIn,
            EXIT: LogOut
        }
        return icons[type] || Utensils
    }

    const getLogColor = (type: string) => {
        const colors: any = {
            FOOD: "text-orange-600 bg-orange-50",
            NAP: "text-blue-600 bg-blue-50",
            DIAPER: "text-pink-600 bg-pink-50",
            MOOD: "text-yellow-600 bg-yellow-50",
            HEALTH: "text-rose-600 bg-rose-50",
            ENTRY: "text-green-600 bg-green-50",
            EXIT: "text-red-600 bg-red-50"
        }
        return colors[type] || "text-slate-600 bg-slate-50"
    }

    const getLogLabel = (type: string) => {
        const labels: any = {
            FOOD: "Comida",
            NAP: "Siesta",
            DIAPER: "Pañal",
            MOOD: "Ánimo",
            HEALTH: "Salud",
            ENTRY: "Entrada",
            EXIT: "Salida"
        }
        return labels[type] || type
    }

    const filteredLogs = logs.filter(log =>
        `${log.student?.firstName || ''} ${log.student?.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Mostrar los últimos 5 registros por defecto o todos si el usuario lo solicita
    const displayedLogs = showAll || selectedDate ? filteredLogs : filteredLogs.slice(0, 5)

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Bitácora de Cuidado Diario</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-50 text-amber-600 border border-amber-200">
                            {selectedDate ? `Fecha: ${selectedDate}` : 'Últimos Registros'}
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
                        Alimentación, descanso, higiene y actividades registradas en la guardería.
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                {/* Filtros */}
                <Card className="md:col-span-1 rounded-2xl border-slate-200/80 shadow-sm bg-white h-fit">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold text-slate-700">Filtros Opcionales</CardTitle>
                        <CardDescription className="text-xs">Por defecto se muestran los últimos 5 registros.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase text-slate-400">Buscar Alumno</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                <Input
                                    placeholder="Nombre del alumno..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9 text-xs rounded-xl h-9"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase text-slate-400">Filtrar por Fecha</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                <Input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="pl-9 text-xs rounded-xl h-9"
                                />
                            </div>
                        </div>

                        {selectedDate && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedDate("")}
                                className="w-full text-xs font-bold text-slate-600 rounded-xl gap-1.5"
                            >
                                <RotateCcw className="h-3.5 w-3.5" /> Ver Más Recientes
                            </Button>
                        )}
                    </CardContent>
                </Card>

                {/* Bitácora Principal */}
                <Card className="md:col-span-3 rounded-2xl border-slate-200/80 shadow-sm bg-white overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between pb-3 bg-slate-50/50 border-b border-slate-100">
                        <div>
                            <CardTitle className="text-base font-bold text-slate-800">
                                {selectedDate ? `Registros del ${selectedDate}` : 'Últimos 5 Registros Recientes'}
                            </CardTitle>
                            <CardDescription className="text-xs text-slate-400">
                                {selectedDate ? 'Filtrado por día' : `Mostrando ${displayedLogs.length} de ${filteredLogs.length} registros en total`}
                            </CardDescription>
                        </div>
                        <Badge variant="outline" className="font-mono text-xs bg-white">
                            {filteredLogs.length} total
                        </Badge>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-16 space-y-3">
                                <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-sky-500"></div>
                                <p className="text-xs text-slate-400 font-medium">Cargando bitácora...</p>
                            </div>
                        ) : displayedLogs.length === 0 ? (
                            <div className="text-center py-16 p-6">
                                <Utensils className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                                <p className="text-sm font-bold text-slate-600">No se encontraron registros</p>
                                <p className="text-xs text-slate-400 mt-1">No hay actividades para el criterio seleccionado.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                                            <TableHead className="w-[130px] py-2.5 px-4">Fecha / Hora</TableHead>
                                            <TableHead className="py-2.5 px-4">Alumno</TableHead>
                                            <TableHead className="py-2.5 px-4">Actividad</TableHead>
                                            <TableHead className="py-2.5 px-4">Detalles</TableHead>
                                            <TableHead className="py-2.5 px-4 text-right">Docente</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody className="text-xs divide-y divide-slate-100">
                                        {displayedLogs.map((log) => {
                                            const Icon = getLogIcon(log.type)
                                            const logDate = new Date(log.date)
                                            const formattedDate = logDate.toLocaleDateString('es-EC', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })
                                            const formattedTime = logDate.toLocaleTimeString('es-EC', {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                hour12: false
                                            })

                                            return (
                                                <TableRow key={log.id} className="hover:bg-slate-50/60 transition-colors">
                                                    <TableCell className="py-3 px-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-slate-800 text-[11px]">{formattedDate}</span>
                                                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                                                <Clock className="h-2.5 w-2.5" /> {formattedTime}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-7 w-7 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center text-[10px] font-black flex-shrink-0">
                                                                {(log.student?.firstName?.[0] || 'A')}{(log.student?.lastName?.[0] || '')}
                                                            </div>
                                                            <span className="font-bold text-slate-800">
                                                                {log.student?.firstName} {log.student?.lastName}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4">
                                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getLogColor(log.type)}`}>
                                                            <Icon className="h-3 w-3" />
                                                            {getLogLabel(log.type)}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 max-w-[280px]">
                                                        {(() => {
                                                            try {
                                                                const data = typeof log.details === 'string' ? JSON.parse(log.details) : log.details
                                                                const note = data?.note ?? (typeof log.details === 'string' && !log.details.startsWith('{') ? log.details : null)
                                                                const mediaUrls: string[] = data?.mediaUrls ?? (data?.photoUrl ? [data.photoUrl] : [])
                                                                return (
                                                                    <div className="flex flex-col gap-1">
                                                                        {note && <span className="text-slate-600 font-medium line-clamp-2">{note}</span>}
                                                                        {mediaUrls.length > 0 && (
                                                                            <div className="flex gap-1.5 flex-wrap">
                                                                                {mediaUrls.map((url: string, i: number) => {
                                                                                    const fullUrl = url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_URL ?? ''}${url}`
                                                                                    return (
                                                                                        <a
                                                                                            key={i}
                                                                                            href={fullUrl}
                                                                                            target="_blank"
                                                                                            rel="noreferrer"
                                                                                            className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded"
                                                                                        >
                                                                                            <ImageIcon className="h-3 w-3" /> Foto {mediaUrls.length > 1 ? i + 1 : ''}
                                                                                        </a>
                                                                                    )
                                                                                })}
                                                                            </div>
                                                                        )}
                                                                        {!note && mediaUrls.length === 0 && (
                                                                            <span className="text-slate-400 italic text-[11px]">Sin observaciones</span>
                                                                        )}
                                                                    </div>
                                                                )
                                                            } catch (e) {
                                                                return <span className="text-slate-500 italic text-[11px]">{String(log.details)}</span>
                                                            }
                                                        })()}
                                                    </TableCell>
                                                    <TableCell className="py-3 px-4 text-right">
                                                        <div className="flex items-center justify-end gap-1 text-slate-400 text-xs">
                                                            <User className="h-3 w-3" />
                                                            <span>{log.creator?.fullName?.split(' ')[0] || 'Docente'}</span>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>

                                {!showAll && !selectedDate && filteredLogs.length > 5 && (
                                    <div className="p-3 text-center bg-slate-50/50 border-t border-slate-100">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowAll(true)}
                                            className="text-xs font-bold text-sky-600 hover:text-sky-700 hover:bg-sky-50"
                                        >
                                            Ver todos los registros ({filteredLogs.length}) &darr;
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
