'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
    Users, Plus, Search, Download, 
    FileText, Phone, Mail, CreditCard, 
    Trash2, Eye, LayoutGrid, List, X,
    Calendar, Shield, Briefcase, MapPin,
    CheckCircle2, AlertCircle, Loader2
} from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

export default function HrStaffPage() {
    const [loading, setLoading] = useState(true)
    const [staff, setStaff] = useState<any[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [roleFilter, setRoleFilter] = useState('ALL')
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
    
    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedStaff, setSelectedStaff] = useState<any>(null)
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        fullName: '',
        username: '',
        password: '',
        role: 'TEACHER',
        identification: '',
        phone: '',
        address: '',
        contractType: 'INDEFINIDO',
        salary: '460',
        startDate: new Date().toISOString().split('T')[0],
        department: 'ACADEMICO'
    })

    const fetchStaff = async () => {
        setLoading(true)
        try {
            const res = await api.get('/staff')
            setStaff(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            console.error('Error al cargar personal:', err)
            setStaff([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStaff()
        
        // Auto-open modal if requested via URL
        const params = new URLSearchParams(window.location.search)
        if (params.get('openModal') === 'true') {
            setIsModalOpen(true)
            window.history.replaceState({}, '', window.location.pathname)
        }
    }, [])

    const handleCreateStaff = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const email = `${formData.username.trim().toLowerCase()}@souldaykids.com`
            await api.post('/staff', {
                fullName: formData.fullName.trim(),
                email,
                password: formData.password,
                role: formData.role,
                identification: formData.identification.trim(),
                phone: formData.phone.trim(),
                address: formData.address.trim(),
                salary: formData.salary,
                startDate: formData.startDate,
                contractType: formData.contractType,
                department: formData.department
            })
            setIsModalOpen(false)
            setStep(1)
            setFormData({
                fullName: '', username: '', password: '', role: 'TEACHER',
                identification: '', phone: '', address: '', contractType: 'INDEFINIDO', salary: '460',
                startDate: new Date().toISOString().split('T')[0],
                department: 'ACADEMICO'
            })
            fetchStaff()
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error al guardar el nuevo registro de personal')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`¿Está seguro de eliminar a ${name} del directorio institucional?`)) return
        try {
            await api.delete(`/staff/${id}`)
            fetchStaff()
        } catch (err: any) {
            alert(err.response?.data?.message || 'Error al eliminar registro')
        }
    }

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'TEACHER':
                return <Badge className="bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200">Docente de Aula</Badge>
            case 'ADMIN':
            case 'OWNER':
                return <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200">Administrativo</Badge>
            case 'MEDICAL':
                return <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200">Staff Médico</Badge>
            case 'SERVICE':
                return <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200">Servicios y Apoyo</Badge>
            default:
                return <Badge variant="outline" className="text-slate-600">{role}</Badge>
        }
    }

    const filteredStaff = staff.filter(m => {
        const name = (m.user?.fullName || '').toLowerCase()
        const email = (m.user?.email || '').toLowerCase()
        const id = (m.staffProfile?.identification || '').toLowerCase()
        const phone = (m.staffProfile?.phoneNumber || m.staffProfile?.phone || '').toLowerCase()
        const query = searchTerm.toLowerCase()
        const matchesQuery = name.includes(query) || email.includes(query) || id.includes(query) || phone.includes(query)

        if (roleFilter === 'ALL') return matchesQuery
        if (roleFilter === 'ADMIN') return matchesQuery && (m.role === 'ADMIN' || m.role === 'OWNER')
        return matchesQuery && m.role === roleFilter
    })

    return (
        <div className="space-y-6 animate-in fade-in duration-300 pb-16">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                        Directorio de Personal & Expedientes
                        <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                            {staff.length} Registrados
                        </span>
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Expedientes institucionales, contratos y credenciales del equipo de SoulDay Kids.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button 
                        onClick={() => setIsModalOpen(true)}
                        className="h-11 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-md"
                    >
                        <Plus className="mr-2 h-4 w-4" /> Nuevo Colaborador
                    </Button>
                </div>
            </div>

            {/* Filter and View Toggle Bar */}
            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                        placeholder="Buscar por nombre, CI, teléfono o correo..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-10 pl-9 rounded-xl border-slate-200 bg-slate-50/50 text-sm focus:bg-white" 
                    />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium shrink-0">
                        <button
                            onClick={() => setRoleFilter('ALL')}
                            className={`px-3 py-1.5 rounded-lg transition-all ${roleFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                            Todos ({staff.length})
                        </button>
                        <button
                            onClick={() => setRoleFilter('TEACHER')}
                            className={`px-3 py-1.5 rounded-lg transition-all ${roleFilter === 'TEACHER' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                            Docentes
                        </button>
                        <button
                            onClick={() => setRoleFilter('ADMIN')}
                            className={`px-3 py-1.5 rounded-lg transition-all ${roleFilter === 'ADMIN' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                            Administración
                        </button>
                        <button
                            onClick={() => setRoleFilter('MEDICAL')}
                            className={`px-3 py-1.5 rounded-lg transition-all ${roleFilter === 'MEDICAL' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                            Salud
                        </button>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                            title="Vista Cuadrícula"
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('table')}
                            className={`p-1.5 rounded-lg transition-all ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                            title="Vista Tabla"
                        >
                            <List className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm font-medium text-slate-500 mt-2">Cargando directorio de personal...</p>
                </div>
            ) : filteredStaff.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 p-8">
                    <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-700">No se encontraron colaboradores</h3>
                    <p className="text-xs text-slate-400 mt-1">Intenta con otro término de búsqueda o registra un nuevo colaborador.</p>
                </div>
            ) : viewMode === 'grid' ? (
                /* Grid View */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredStaff.map((member) => {
                        const name = member.user?.fullName || 'Colaborador'
                        const email = member.user?.email || '---'
                        const phone = member.staffProfile?.phoneNumber || member.staffProfile?.phone || ''
                        const idCard = member.staffProfile?.identification || ''
                        const salary = member.staffProfile?.salary || '0'
                        const contract = member.staffProfile?.contractType || 'INDEFINIDO'
                        const initial = name.charAt(0).toUpperCase()

                        return (
                            <Card key={member.id} className="rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                                <CardContent className="p-4 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                                                {initial}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 text-sm leading-tight truncate" title={name}>
                                                    {name}
                                                </p>
                                                <p className="text-[11px] text-slate-400 truncate mt-0.5">{email}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-1">
                                        {getRoleBadge(member.role)}
                                    </div>

                                    <div className="bg-slate-50/80 rounded-xl p-2.5 text-xs space-y-1.5 border border-slate-100">
                                        <div className="flex items-center justify-between text-slate-600">
                                            <span className="text-[11px] text-slate-400">C.I.:</span>
                                            <span className="font-medium text-slate-800">{idCard || 'No registrada'}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-slate-600">
                                            <span className="text-[11px] text-slate-400">Teléfono:</span>
                                            {phone ? (
                                                <a href={`tel:${phone}`} className="font-medium text-primary hover:underline flex items-center gap-1">
                                                    <Phone className="h-3 w-3" /> {phone}
                                                </a>
                                            ) : (
                                                <span className="text-slate-400">Sin teléfono</span>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between text-slate-600 pt-1 border-t border-slate-100">
                                            <span className="text-[11px] text-slate-400">Contrato:</span>
                                            <span className="font-semibold text-slate-700 text-[10px] uppercase">{contract}</span>
                                        </div>
                                        {salary && salary !== '0' && salary !== '0.00' && (
                                            <div className="flex items-center justify-between text-slate-600">
                                                <span className="text-[11px] text-slate-400">Sueldo Base:</span>
                                                <span className="font-bold text-emerald-700">${parseFloat(salary).toFixed(2)}</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>

                                <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => setSelectedStaff(member)}
                                        className="h-8 px-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
                                    >
                                        <Eye className="h-3.5 w-3.5 mr-1" /> Expediente
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => handleDelete(member.id, name)}
                                        className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                                        title="Eliminar colaborador"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <>
                    {/* Vista Móvil (< md): Siempre en tarjetas para evitar desbordamiento */}
                    <div className="block md:hidden space-y-3">
                        {filteredStaff.map((member) => {
                            const name = member.user?.fullName || 'Colaborador'
                            const email = member.user?.email || '---'
                            const phone = member.staffProfile?.phoneNumber || member.staffProfile?.phone || ''
                            const idCard = member.staffProfile?.identification || ''
                            const salary = member.staffProfile?.salary || '0'
                            const contract = member.staffProfile?.contractType || 'INDEFINIDO'
                            const initial = name.charAt(0).toUpperCase()

                            return (
                                <Card key={member.id} className="rounded-2xl border border-slate-100 shadow-xs bg-white overflow-hidden p-4 space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm shrink-0">
                                                {initial}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 text-sm leading-tight truncate">{name}</p>
                                                <p className="text-xs text-slate-400 truncate mt-0.5">{email}</p>
                                            </div>
                                        </div>
                                        <div>{getRoleBadge(member.role)}</div>
                                    </div>

                                    <div className="bg-slate-50/80 rounded-xl p-2.5 text-xs space-y-1.5 border border-slate-100">
                                        <div className="flex items-center justify-between text-slate-600">
                                            <span className="text-[11px] text-slate-400">C.I.:</span>
                                            <span className="font-medium text-slate-800">{idCard || 'No registrada'}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-slate-600">
                                            <span className="text-[11px] text-slate-400">Teléfono:</span>
                                            {phone ? (
                                                <a href={`tel:${phone}`} className="font-medium text-primary hover:underline flex items-center gap-1">
                                                    <Phone className="h-3 w-3" /> {phone}
                                                </a>
                                            ) : (
                                                <span className="text-slate-400">Sin teléfono</span>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between text-slate-600 pt-1 border-t border-slate-100">
                                            <span className="text-[11px] text-slate-400">Contrato:</span>
                                            <span className="font-semibold text-slate-700 text-[10px] uppercase">{contract}</span>
                                        </div>
                                        {salary && salary !== '0' && salary !== '0.00' && (
                                            <div className="flex items-center justify-between text-slate-600">
                                                <span className="text-[11px] text-slate-400">Sueldo Base:</span>
                                                <span className="font-bold text-emerald-700">${parseFloat(salary).toFixed(2)}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 pt-1">
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={() => setSelectedStaff(member)}
                                            className="flex-1 h-9 rounded-xl text-xs font-semibold text-slate-700"
                                        >
                                            <Eye className="h-3.5 w-3.5 mr-1.5" /> Ver Expediente
                                        </Button>
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={() => handleDelete(member.id, name)}
                                            className="h-9 px-3 rounded-xl text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50"
                                        >
                                            <Trash2 className="h-3.5 w-3.5 mr-1" /> Eliminar
                                        </Button>
                                    </div>
                                </Card>
                            )
                        })}
                    </div>

                    {/* Vista Desktop (>= md): Tabla compacta */}
                    <div className="hidden md:block">
                        <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50/75">
                                <TableRow className="border-slate-100">
                                    <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Colaborador</TableHead>
                                    <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Cargo / Rol</TableHead>
                                    <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Identificación & Contacto</TableHead>
                                    <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase">Contrato & Sueldo</TableHead>
                                    <TableHead className="py-3 px-4 text-xs font-bold text-slate-500 uppercase text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredStaff.map((member) => {
                                    const name = member.user?.fullName || 'Colaborador'
                                    const email = member.user?.email || '---'
                                    const phone = member.staffProfile?.phoneNumber || member.staffProfile?.phone || ''
                                    const idCard = member.staffProfile?.identification || ''
                                    const salary = member.staffProfile?.salary || '0'
                                    const contract = member.staffProfile?.contractType || 'INDEFINIDO'
                                    const initial = name.charAt(0).toUpperCase()

                                    return (
                                        <TableRow key={member.id} className="border-slate-50 hover:bg-slate-50/50">
                                            <TableCell className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                                                        {initial}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 text-sm leading-none">{name}</p>
                                                        <p className="text-xs text-slate-400 mt-1">{email}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-3 px-4">
                                                {getRoleBadge(member.role)}
                                            </TableCell>
                                            <TableCell className="py-3 px-4 text-xs text-slate-600">
                                                <p className="font-semibold text-slate-800">{idCard || 'C.I. no registrada'}</p>
                                                {phone ? (
                                                    <a href={`tel:${phone}`} className="text-primary hover:underline flex items-center gap-1 mt-0.5">
                                                        <Phone className="h-3 w-3" /> {phone}
                                                    </a>
                                                ) : (
                                                    <span className="text-slate-400">Sin teléfono</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="py-3 px-4 text-xs text-slate-600">
                                                <Badge variant="outline" className="text-[10px] uppercase font-bold text-slate-700">
                                                    {contract}
                                                </Badge>
                                                {salary && salary !== '0' && salary !== '0.00' && (
                                                    <p className="font-bold text-emerald-700 mt-1">${parseFloat(salary).toFixed(2)}</p>
                                                )}
                                            </TableCell>
                                            <TableCell className="py-3 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm"
                                                        onClick={() => setSelectedStaff(member)}
                                                        className="h-8 px-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                                                    >
                                                        <Eye className="h-3.5 w-3.5 mr-1" /> Ver
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm"
                                                        onClick={() => handleDelete(member.id, name)}
                                                        className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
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
            )}

            {/* Modal: Ver Expediente Completo */}
            {selectedStaff && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center text-sm">
                                    {(selectedStaff.user?.fullName || 'C').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 text-base leading-tight">
                                        {selectedStaff.user?.fullName}
                                    </h3>
                                    <p className="text-xs text-slate-400">Expediente Institucional</p>
                                </div>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setSelectedStaff(null)}
                                className="h-8 w-8 p-0 rounded-full text-slate-400 hover:text-slate-700"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-sm">
                            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <span className="text-xs font-semibold text-slate-500">Rol Institucional:</span>
                                <div>{getRoleBadge(selectedStaff.role)}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[11px] text-slate-400 block mb-1">Cédula de Identidad:</span>
                                    <span className="font-bold text-slate-900">
                                        {selectedStaff.staffProfile?.identification || 'No registrada'}
                                    </span>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[11px] text-slate-400 block mb-1">Teléfono Móvil:</span>
                                    <span className="font-bold text-slate-900">
                                        {selectedStaff.staffProfile?.phoneNumber || selectedStaff.staffProfile?.phone || 'No registrado'}
                                    </span>
                                </div>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <span className="text-[11px] text-slate-400 block mb-1">Correo Electrónico:</span>
                                <span className="font-semibold text-slate-800 break-all">
                                    {selectedStaff.user?.email || '---'}
                                </span>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <span className="text-[11px] text-slate-400 block mb-1">Dirección Domiciliaria:</span>
                                <span className="font-medium text-slate-700">
                                    {selectedStaff.staffProfile?.address || 'No registrada en el sistema'}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[11px] text-slate-400 block mb-1">Tipo de Contrato:</span>
                                    <Badge variant="outline" className="text-xs uppercase font-bold text-slate-700">
                                        {selectedStaff.staffProfile?.contractType || 'INDEFINIDO'}
                                    </Badge>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                    <span className="text-[11px] text-slate-400 block mb-1">Sueldo Base:</span>
                                    <span className="font-bold text-emerald-700">
                                        ${parseFloat(selectedStaff.staffProfile?.salary || '0').toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                                <span className="text-[11px] text-slate-400 block mb-1">Fecha de Ingreso:</span>
                                <span className="font-medium text-slate-700">
                                    {selectedStaff.staffProfile?.entryDate 
                                        ? new Date(selectedStaff.staffProfile.entryDate).toLocaleDateString('es-EC', { dateStyle: 'long' })
                                        : 'No registrada'}
                                </span>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setSelectedStaff(null)}
                                className="rounded-xl px-4"
                            >
                                Cerrar
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Registro de Nuevo Colaborador */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100">
                        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg">Nuevo Colaborador</h3>
                                <p className="text-xs text-slate-500">Paso {step} de 3</p>
                            </div>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => setIsModalOpen(false)}
                                className="h-8 w-8 p-0 rounded-full text-slate-400 hover:text-slate-700"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Step indicator */}
                        <div className="flex border-b border-slate-100 bg-slate-50/30">
                            {[
                                { s: 1, title: 'Datos Personales' },
                                { s: 2, title: 'Acceso Sistema' },
                                { s: 3, title: 'Contrato y Sueldo' }
                            ].map(st => (
                                <button
                                    key={st.s}
                                    type="button"
                                    onClick={() => setStep(st.s)}
                                    className={`flex-1 py-2 text-xs font-semibold text-center border-b-2 transition-all ${
                                        step === st.s 
                                            ? 'border-slate-900 text-slate-900 bg-white' 
                                            : 'border-transparent text-slate-400 hover:text-slate-700'
                                    }`}
                                >
                                    {st.title}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={step === 3 ? handleCreateStaff : (e) => { e.preventDefault(); setStep(step + 1); }} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                            {step === 1 && (
                                <div className="space-y-3.5">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-slate-700">Nombre Completo *</Label>
                                        <Input 
                                            required
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                                            placeholder="Ej: Lucía García Morales" 
                                            className="h-11 rounded-xl text-sm" 
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-slate-700">Cédula / Identificación *</Label>
                                            <Input 
                                                required
                                                value={formData.identification}
                                                onChange={(e) => setFormData({...formData, identification: e.target.value})}
                                                placeholder="17XXXXXXXX" 
                                                className="h-11 rounded-xl text-sm" 
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-slate-700">Teléfono Móvil</Label>
                                            <Input 
                                                value={formData.phone}
                                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                                placeholder="09XXXXXXXX" 
                                                className="h-11 rounded-xl text-sm" 
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-slate-700">Dirección Domiciliaria</Label>
                                        <Input 
                                            value={formData.address}
                                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                                            placeholder="Sector y calles principales" 
                                            className="h-11 rounded-xl text-sm" 
                                        />
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-3.5">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-slate-700">Usuario Corporativo *</Label>
                                        <div className="flex items-center gap-2">
                                            <Input 
                                                required
                                                value={formData.username}
                                                onChange={(e) => setFormData({...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '')})}
                                                placeholder="ej: lgarcia" 
                                                className="h-11 rounded-xl text-sm font-semibold" 
                                            />
                                            <span className="text-xs font-bold text-slate-400 shrink-0">@souldaykids.com</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-slate-700">Contraseña de Acceso *</Label>
                                        <Input 
                                            required
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                                            placeholder="Mínimo 6 caracteres" 
                                            className="h-11 rounded-xl text-sm" 
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-slate-700">Rol Institucional</Label>
                                        <select 
                                            value={formData.role}
                                            onChange={(e) => setFormData({...formData, role: e.target.value})}
                                            className="w-full h-11 rounded-xl bg-white border border-slate-200 px-3 text-sm font-semibold text-slate-800"
                                        >
                                            <option value="TEACHER">Docente de Aula</option>
                                            <option value="ADMIN">Administrativo</option>
                                            <option value="MEDICAL">Staff Médico</option>
                                            <option value="SERVICE">Servicios y Apoyo</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-3.5">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-slate-700">Sueldo Base ($)</Label>
                                            <Input 
                                                type="number"
                                                step="0.01"
                                                value={formData.salary}
                                                onChange={(e) => setFormData({...formData, salary: e.target.value})}
                                                className="h-11 rounded-xl text-sm font-bold text-emerald-700" 
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-slate-700">Modalidad Contrato</Label>
                                            <select 
                                                value={formData.contractType}
                                                onChange={(e) => setFormData({...formData, contractType: e.target.value})}
                                                className="w-full h-11 rounded-xl bg-white border border-slate-200 px-3 text-sm font-semibold text-slate-800"
                                            >
                                                <option value="INDEFINIDO">Indefinido</option>
                                                <option value="TEMPORAL">Temporal / Prueba</option>
                                                <option value="POR_HORAS">Servicios Prestados</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold text-slate-700">Fecha de Ingreso</Label>
                                        <Input 
                                            type="date" 
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                                            className="h-11 rounded-xl text-sm" 
                                        />
                                    </div>
                                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                                        <span className="text-slate-500 font-medium">Aporte estimado IESS (9.45%):</span>
                                        <span className="font-bold text-rose-600">
                                            -${(parseFloat(formData.salary || '0') * 0.0945).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="pt-3 flex gap-2 justify-between">
                                {step > 1 ? (
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={() => setStep(step - 1)}
                                        className="h-10 px-4 rounded-xl text-xs font-semibold"
                                    >
                                        Atrás
                                    </Button>
                                ) : (
                                    <Button 
                                        type="button" 
                                        variant="ghost" 
                                        onClick={() => setIsModalOpen(false)}
                                        className="h-10 px-4 rounded-xl text-xs"
                                    >
                                        Cancelar
                                    </Button>
                                )}

                                <Button 
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                                >
                                    {isSubmitting ? (
                                        <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Guardando...</>
                                    ) : step === 3 ? (
                                        'Finalizar Registro'
                                    ) : (
                                        'Continuar'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
