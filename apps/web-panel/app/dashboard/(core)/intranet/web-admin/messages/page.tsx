'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
    Mail, Search, Filter, 
    MoreHorizontal, Download, FileText, 
    TrendingUp, UserCheck, Clock, CheckCircle2,
    Calendar, AtSign, Key, CreditCard, X,
    ChevronRight, Briefcase, Trash2,
    Eye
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

export default function WebMessagesPage() {
    const [loading, setLoading] = useState(true)
    const [messages, setMessages] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const data = await fetch('/api-backoffice/web-admin/contact').then(res => res.json())
                setMessages(Array.isArray(data) ? data : (data.docs || []))
            } catch (error) {
                console.error('Error fetching messages:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchMessages()
    }, [])

    const filtered = messages.filter(m => 
        m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.message?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        Mensajes de Contacto <Mail className="h-8 w-8 text-blue-600" />
                    </h1>
                    <p className="text-slate-500 mt-2 text-lg">Consultas recibidas desde el sitio web souldaykids.com</p>
                </div>
            </div>

            <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white">
                <CardHeader className="p-10 border-b border-slate-50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input 
                                placeholder="Buscar por nombre, correo o contenido..." 
                                className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-lg"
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
                                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Remitente</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Mensaje</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Estado</TableHead>
                                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right pr-10">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="h-10 w-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                                            <p className="font-bold text-slate-400">Cargando mensajes...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Mail className="h-12 w-12 text-slate-200" />
                                            <p className="font-bold text-slate-400">No se encontraron mensajes activos.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filtered.map((msg) => (
                                <TableRow key={msg.id} className="group hover:bg-slate-50/50 transition-all border-slate-50">
                                    <TableCell className="px-10 py-6">
                                        <p className="font-black text-slate-900 text-base">{format(new Date(msg.createdAt), 'dd MMM yyyy', { locale: es })}</p>
                                        <p className="text-xs font-bold text-slate-400">{format(new Date(msg.createdAt), 'HH:mm')}</p>
                                    </TableCell>
                                    <TableCell className="py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400">
                                                {msg.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 text-base">{msg.name}</p>
                                                <p className="text-sm font-bold text-slate-400">{msg.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-6 max-w-md">
                                        <p className="text-slate-600 font-medium line-clamp-2 text-sm leading-relaxed">{msg.message}</p>
                                    </TableCell>
                                    <TableCell className="py-6 text-center">
                                        {msg.readed ? (
                                            <Badge className="bg-emerald-50 text-emerald-600 border-none px-4 py-1.5 rounded-xl font-bold uppercase tracking-tighter text-[10px]">Leído</Badge>
                                        ) : (
                                            <Badge className="bg-blue-50 text-blue-600 border-none px-4 py-1.5 rounded-xl font-bold uppercase tracking-tighter text-[10px]">Nuevo</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="py-6 text-right pr-10">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white hover:shadow-lg transition-all text-slate-400 hover:text-blue-600">
                                                <Eye className="h-5 w-5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white hover:shadow-lg transition-all text-slate-400 hover:text-rose-600">
                                                <Trash2 className="h-5 w-5" />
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
