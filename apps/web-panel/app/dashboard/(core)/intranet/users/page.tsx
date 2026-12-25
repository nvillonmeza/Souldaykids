'use client'

import { useEffect, useState, useMemo } from 'react'
import api from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    Users, Shield, Activity, UserPlus,
    Key, Trash2, CheckCircle2, XCircle,
    Loader2, Search, Copy, Check, Baby, Mail
} from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'

const DEFAULT_BASE_PASSWORD = 'Soulday2026!'
const APP_WEB_URL = 'https://educations.souldaykids.com'

export default function ActiveDirectoryPage() {
    const [accounts, setAccounts] = useState<any[]>([])
    const [logs, setLogs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

    const router = useRouter()

    const showToast = (text: string, type: 'success' | 'error' = 'success') => {
        setToast({ text, type })
        setTimeout(() => setToast(null), 3500)
    }

    const fetchData = async () => {
        setLoading(true)
        try {
            const [staffRes, logsRes] = await Promise.all([
                api.get('/staff?all=true').catch(() => ({ data: [] })),
                api.get('/staff/logs').catch(() => ({ data: [] }))
            ])
            setAccounts(Array.isArray(staffRes.data) ? staffRes.data : [])
            setLogs(Array.isArray(logsRes.data) ? logsRes.data : [])
        } catch (err) {
            console.error('Error al cargar directorio de usuarios:', err)
            setAccounts([])
            setLogs([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleCreateStaffRedirect = () => {
        router.push('/dashboard/hr/staff?openModal=true')
    }

    const handleChangePassword = async (member: any) => {
        const newPassword = prompt(
            `Ingresa la nueva contraseña para ${member.user?.fullName || member.user?.email}:`,
            DEFAULT_BASE_PASSWORD
        )
        if (newPassword && newPassword.trim() !== '') {
            try {
                await api.patch(`/staff/${member.id}`, { password: newPassword.trim() })
                showToast(`Contraseña actualizada para ${member.user?.email}`, 'success')
            } catch (err) {
                showToast('Error al actualizar contraseña', 'error')
            }
        }
    }

    const handleCopyAccess = async (member: any) => {
        const email = member.user?.email || ''
        const fullName = member.user?.fullName || 'Representante'
        const isParent = member.role === 'GUARDIAN'
        const message = isParent
            ? `¡Hola ${fullName}! 👋\n\nYa tienes activo tu acceso a la App de SoulDay Kids:\n🌐 Enlace: ${APP_WEB_URL}\n📧 Correo: ${email}\n🔑 Contraseña base: ${DEFAULT_BASE_PASSWORD}\n\n(Recuerda escribir el correo sin espacios).`
            : `Accesos SoulDay Kids:\n🌐 App: ${APP_WEB_URL}\n📧 Correo: ${email}\n🔑 Contraseña base: ${DEFAULT_BASE_PASSWORD}`

        try {
            await navigator.clipboard.writeText(message)
            setCopiedId(member.id)
            showToast(`Accesos de ${email} copiados para WhatsApp`, 'success')
            setTimeout(() => setCopiedId(null), 2000)
        } catch {
            prompt('Copia este mensaje:', message)
        }
    }

    const handleDelete = async (member: any) => {
        if (confirm(`¿Seguro que deseas revocar el acceso de ${member.user?.fullName}?`)) {
            try {
                await api.delete(`/staff/${member.id}`)
                showToast('Acceso revocado correctamente', 'success')
                fetchData()
            } catch (err) {
                showToast('Error al eliminar acceso', 'error')
            }
        }
    }

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'OWNER':
                return <Badge className="bg-slate-900 text-white border-none text-[10px] font-bold">Dueño</Badge>
            case 'ADMIN':
                return <Badge className="bg-blue-600 text-white border-none text-[10px] font-bold">Administrador</Badge>
            case 'TEACHER':
                return <Badge className="bg-emerald-600 text-white border-none text-[10px] font-bold">Profesora / Tía</Badge>
            case 'STUDENT':
                return <Badge className="bg-amber-600 text-white border-none text-[10px] font-bold">Alumno</Badge>
            case 'GUARDIAN':
                return <Badge className="bg-sky-100 text-sky-800 border border-sky-200 text-[10px] font-bold">Padre / App Web</Badge>
            default:
                return <Badge variant="outline" className="text-slate-600 text-[10px] font-bold">{role}</Badge>
        }
    }

    const getAssociatedStudents = (member: any): { id: string; name: string; relationship: string }[] => {
        const guardians = member.user?.guardians || []
        const list: { id: string; name: string; relationship: string }[] = []
        const seen = new Set<string>()
        for (const g of guardians) {
            for (const sg of g.studentGuardians || []) {
                const stu = sg.student
                if (stu?.id && !seen.has(stu.id)) {
                    seen.add(stu.id)
                    list.push({
                        id: stu.id,
                        name: `${stu.firstName || ''} ${stu.lastName || ''}`.trim() || 'Alumno',
                        relationship: sg.relationship || 'REPRESENTANTE',
                    })
                }
            }
        }
        return list
    }

    const filterList = (list: any[]) => {
        const q = searchTerm.trim().toLowerCase()
        if (!q) return list
        return list.filter(m => {
            const name = (m.user?.fullName || '').toLowerCase()
            const email = (m.user?.email || '').toLowerCase()
            const studentsText = getAssociatedStudents(m).map(s => s.name.toLowerCase()).join(' ')
            return name.includes(q) || email.includes(q) || studentsText.includes(q)
        })
    }

    const parentAccounts = useMemo(
        () => accounts.filter(a => a.role === 'GUARDIAN' && a.user?.email?.includes('@')),
        [accounts]
    )
    const teamAccounts = useMemo(
        () => accounts.filter(a => a.role !== 'GUARDIAN' && a.role !== 'STUDENT'),
        [accounts]
    )

    const filteredParents = useMemo(() => filterList(parentAccounts), [parentAccounts, searchTerm])
    const filteredTeam = useMemo(() => filterList(teamAccounts), [teamAccounts, searchTerm])

    const renderAccountList = (list: any[], emptyTitle: string, showStudentsColumn: boolean = false) => {
        if (loading) {
            return (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm font-medium text-slate-500 mt-2">Cargando cuentas...</p>
                </div>
            )
        }
        if (list.length === 0) {
            return (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 p-8">
                    <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-700">{emptyTitle}</h3>
                    <p className="text-xs text-slate-400 mt-1">No se encontraron cuentas con ese criterio.</p>
                </div>
            )
        }

        return (
            <>
                {/* MOBILE VIEW */}
                <div className="block md:hidden space-y-3">
                    {list.map((member) => {
                        const name = member.user?.fullName || 'Usuario'
                        const email = member.user?.email || '---'
                        const initial = name.charAt(0).toUpperCase()
                        const isActive = member.status === 'ACTIVE' || !member.status
                        const linkedStudents = showStudentsColumn ? getAssociatedStudents(member) : []

                        return (
                            <Card key={member.id} className="rounded-2xl border border-slate-100 shadow-xs bg-white overflow-hidden p-4 space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="h-10 w-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shrink-0">
                                            {initial}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-900 text-sm leading-tight truncate">{name}</p>
                                            <p className="text-xs text-slate-500 truncate mt-0.5 font-mono">{email}</p>
                                        </div>
                                    </div>
                                    <div>{getRoleBadge(member.role)}</div>
                                </div>

                                {showStudentsColumn && (
                                    <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-2.5 space-y-1">
                                        <p className="text-[10px] font-black text-sky-700 uppercase tracking-wider">Alumno(s) Asociado(s)</p>
                                        {linkedStudents.length > 0 ? (
                                            <div className="flex flex-wrap gap-1.5">
                                                {linkedStudents.map((stu) => (
                                                    <Link
                                                        key={stu.id}
                                                        href={`/dashboard/enrollment/students/${stu.id}`}
                                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-xs font-bold text-slate-800 hover:text-sky-700"
                                                    >
                                                        <Baby className="h-3 w-3 text-sky-600" />
                                                        {stu.name}
                                                        <span className="text-[10px] font-medium text-slate-400">({stu.relationship})</span>
                                                    </Link>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-slate-400 italic">Sin alumno vinculado</p>
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                    <span className="text-[11px] text-slate-500 font-medium">Estado de acceso:</span>
                                    {isActive ? (
                                        <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                                            <CheckCircle2 className="h-3.5 w-3.5" /> Activo
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1 text-slate-400 font-bold text-xs">
                                            <XCircle className="h-3.5 w-3.5" /> Inactivo
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 pt-1">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleCopyAccess(member)}
                                        className="flex-1 h-9 rounded-xl text-xs font-semibold text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                                    >
                                        {copiedId === member.id ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                                        {copiedId === member.id ? 'Copiado' : 'WhatsApp'}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleChangePassword(member)}
                                        className="flex-1 h-9 rounded-xl text-xs font-semibold text-blue-700 border-blue-200 hover:bg-blue-50"
                                    >
                                        <Key className="h-3.5 w-3.5 mr-1" /> Clave
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleDelete(member)}
                                        className="h-9 px-3 rounded-xl text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50"
                                        title="Revocar acceso"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </Card>
                        )
                    })}
                </div>

                {/* DESKTOP VIEW */}
                <div className="hidden md:block">
                    <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/75">
                                    <TableRow className="border-slate-100">
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Usuario / Correo de Acceso</TableHead>
                                        {showStudentsColumn && (
                                            <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Alumno Asociado</TableHead>
                                        )}
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Rol</TableHead>
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Estado</TableHead>
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {list.map((member) => {
                                        const name = member.user?.fullName || 'Usuario'
                                        const email = member.user?.email || '---'
                                        const initial = name.charAt(0).toUpperCase()
                                        const isActive = member.status === 'ACTIVE' || !member.status
                                        const linkedStudents = showStudentsColumn ? getAssociatedStudents(member) : []

                                        return (
                                            <TableRow key={member.id} className="border-slate-50 hover:bg-slate-50/50">
                                                <TableCell className="py-3 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-9 w-9 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                                                            {initial}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-900 text-sm leading-none">{name}</p>
                                                            <p className="text-xs text-slate-500 font-mono mt-1">{email}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                {showStudentsColumn && (
                                                    <TableCell className="py-3 px-4">
                                                        {linkedStudents.length > 0 ? (
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {linkedStudents.map((stu) => (
                                                                    <Link
                                                                        key={stu.id}
                                                                        href={`/dashboard/enrollment/students/${stu.id}`}
                                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200/80 text-xs font-bold text-sky-900 hover:bg-sky-100 transition-colors"
                                                                    >
                                                                        <Baby className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                                                                        <span>{stu.name}</span>
                                                                        <span className="text-[10px] font-semibold text-sky-600/80">({stu.relationship})</span>
                                                                    </Link>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs text-slate-400 italic">Sin alumno vinculado</span>
                                                        )}
                                                    </TableCell>
                                                )}
                                                <TableCell className="py-3 px-4">
                                                    {getRoleBadge(member.role)}
                                                </TableCell>
                                                <TableCell className="py-3 px-4">
                                                    {isActive ? (
                                                        <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold">
                                                            <CheckCircle2 className="h-3.5 w-3.5" /> Activo
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1.5 text-slate-400 text-xs font-bold">
                                                            <XCircle className="h-3.5 w-3.5" /> Inactivo
                                                        </span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="py-3 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Button
                                                            title="Copiar mensaje con accesos para WhatsApp"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                                            onClick={() => handleCopyAccess(member)}
                                                        >
                                                            {copiedId === member.id ? <Check className="h-3.5 w-3.5 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                                                            {copiedId === member.id ? 'Copiado' : 'Copiar acceso'}
                                                        </Button>
                                                        <Button
                                                            title="Cambiar o Restablecer Contraseña"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                                                            onClick={() => handleChangePassword(member)}
                                                        >
                                                            <Key className="h-3.5 w-3.5 mr-1" /> Clave
                                                        </Button>
                                                        <Button
                                                            title="Revocar Acceso"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                                                            onClick={() => handleDelete(member)}
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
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
        )
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-300 pb-16">
            {toast && (
                <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl border text-xs font-black uppercase tracking-wider ${
                    toast.type === 'success'
                        ? 'bg-emerald-950 text-emerald-200 border-emerald-800'
                        : 'bg-rose-950 text-rose-200 border-rose-800'
                }`}>
                    {toast.text}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        Cuentas & Accesos
                        <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                            {parentAccounts.length + teamAccounts.length} Activas
                        </span>
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Administra los accesos de Padres (App Web) y del Equipo interno por separado.
                    </p>
                </div>
                <Button
                    onClick={handleCreateStaffRedirect}
                    className="h-11 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-md"
                >
                    <UserPlus className="mr-2 h-4 w-4" /> Crear Profesora / Staff
                </Button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-4 bg-white">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Padres (App Web)</p>
                    <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-2xl font-black text-sky-600">{parentAccounts.length}</p>
                        <span className="text-xs font-semibold text-slate-400">Cuentas activas</span>
                    </div>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-4 bg-white">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Equipo y Tías</p>
                    <div className="flex items-baseline gap-2 mt-1">
                        <p className="text-2xl font-black text-emerald-600">{teamAccounts.length}</p>
                        <span className="text-xs font-semibold text-slate-400">Internos</span>
                    </div>
                </Card>
                <Card className="rounded-2xl border border-slate-100 shadow-xs p-4 bg-slate-900 text-white col-span-2 sm:col-span-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contraseña Base (Nuevos)</p>
                    <p className="text-base sm:text-lg font-black font-mono text-emerald-400 mt-1">{DEFAULT_BASE_PASSWORD}</p>
                </Card>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-sm">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Buscar por padre, correo o nombre del alumno..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 pl-9 rounded-xl border-slate-200 bg-slate-50/50 text-sm focus:bg-white"
                    />
                </div>
            </div>

            <Tabs defaultValue="parents" className="w-full">
                <TabsList className="bg-slate-100 p-1 rounded-xl mb-4 w-full sm:w-auto inline-flex flex-wrap">
                    <TabsTrigger value="parents" className="rounded-lg text-xs font-bold px-4 py-2 flex-1 sm:flex-initial">
                        <Baby className="h-3.5 w-3.5 mr-1.5" /> Padres App Web ({filteredParents.length})
                    </TabsTrigger>
                    <TabsTrigger value="team" className="rounded-lg text-xs font-bold px-4 py-2 flex-1 sm:flex-initial">
                        <Shield className="h-3.5 w-3.5 mr-1.5" /> Equipo y Tías ({filteredTeam.length})
                    </TabsTrigger>
                    <TabsTrigger value="audit" className="rounded-lg text-xs font-bold px-4 py-2 flex-1 sm:flex-initial">
                        <Activity className="h-3.5 w-3.5 mr-1.5" /> Auditoría
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="parents" className="space-y-4">
                    {renderAccountList(filteredParents, 'Sin cuentas de padres encontradas', true)}
                </TabsContent>

                <TabsContent value="team" className="space-y-4">
                    {renderAccountList(filteredTeam, 'Sin cuentas de equipo encontradas', false)}
                </TabsContent>

                <TabsContent value="audit">
                    <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/75">
                                    <TableRow className="border-slate-100">
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Usuario</TableHead>
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Evento</TableHead>
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Dirección IP</TableHead>
                                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Fecha / Hora</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="py-12 text-center text-slate-400 text-xs">
                                                Sin registros de actividad recientes.
                                            </TableCell>
                                        </TableRow>
                                    ) : logs.map((log, i) => (
                                        <TableRow key={i} className="border-slate-50">
                                            <TableCell className="py-3 px-4 font-bold text-slate-900 text-xs">{log.user?.fullName || log.user || 'Sistema'}</TableCell>
                                            <TableCell className="py-3 px-4 text-xs text-slate-600">{log.action || 'Inicio de sesión'}</TableCell>
                                            <TableCell className="py-3 px-4 text-xs text-slate-400 font-mono">{log.ip || '127.0.0.1'}</TableCell>
                                            <TableCell className="py-3 px-4 text-xs text-slate-500 text-right">
                                                {log.createdAt ? new Date(log.createdAt).toLocaleString('es-EC') : 'Reciente'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
