'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Heart, Activity, Search, Baby, LayoutGrid, List, AlertTriangle, ShieldCheck, ChevronRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function MedicalListPage() {
    const [students, setStudents] = useState<any[]>([])
    const [search, setSearch] = useState('')
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await api.get('/students')
                setStudents(Array.isArray(res.data) ? res.data : [])
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchStudents()
    }, [])

    const filtered = students.filter(s =>
        `${s.firstName} ${s.lastName} ${s.identification || ''}`.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Fichas de Salud Infantil</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-600 border border-rose-200">
                            {students.length} Niños
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
                        Historial clínico, tipo sanguíneo, alergias y contactos de emergencia.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Buscar niño o cédula..."
                            className="pl-9 pr-3 rounded-xl h-10 text-xs border-slate-200 bg-white shadow-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className={`h-8 w-8 p-0 rounded-lg ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Vista Cuadrícula"
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewMode('list')}
                            className={`h-8 w-8 p-0 rounded-lg ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Vista Lista"
                        >
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <Heart className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-600">No se encontraron fichas médicas</p>
                    <p className="text-xs text-slate-400 mt-1">Verifica el nombre ingresado en el buscador.</p>
                </div>
            ) : viewMode === 'grid' ? (
                /* Grid View Compacto */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((stu) => {
                        const med = stu.medicalRecords?.[0]
                        const hasAllergies = med?.allergies && med.allergies.trim().length > 0
                        const bloodType = med?.bloodType || 'S/D'

                        return (
                            <Link key={stu.id} href={`/dashboard/enrollment/students/${stu.id}`} className="group">
                                <Card className="rounded-2xl border border-slate-100 hover:border-rose-300 shadow-sm hover:shadow-md transition-all duration-200 bg-white p-4 h-full flex flex-col justify-between">
                                    <div className="space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-xs flex-shrink-0 group-hover:scale-105 transition-transform">
                                                    <Heart className="h-5 w-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-sm font-black text-slate-800 truncate group-hover:text-rose-600 transition-colors">
                                                        {stu.firstName} {stu.lastName}
                                                    </h3>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                        Sala: {stu.enrollments?.[0]?.course?.name || 'Por asignar'}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200 flex-shrink-0">
                                                {bloodType}
                                            </span>
                                        </div>

                                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                                            <div className="flex items-center justify-between text-[11px]">
                                                <span className="text-slate-400 font-bold uppercase text-[9px]">Alergias:</span>
                                                {hasAllergies ? (
                                                    <span className="font-bold text-rose-600 truncate max-w-[150px] inline-flex items-center gap-1">
                                                        <AlertTriangle className="h-3 w-3" /> {med.allergies}
                                                    </span>
                                                ) : (
                                                    <span className="text-emerald-600 font-bold inline-flex items-center gap-1">
                                                        <ShieldCheck className="h-3 w-3" /> Ninguna
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-rose-600 transition-colors">
                                        <span>Ficha Médica</span>
                                        <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </Card>
                            </Link>
                        )
                    })}
                </div>
            ) : (
                /* List View Responsivo */
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                            <tr>
                                <th className="py-2.5 px-4">Alumno</th>
                                <th className="py-2.5 px-4 hidden sm:table-cell">Sala</th>
                                <th className="py-2.5 px-4">Tipo Sangre</th>
                                <th className="py-2.5 px-4">Alergias Reportadas</th>
                                <th className="py-2.5 px-4 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 font-medium">
                            {filtered.map((stu) => {
                                const med = stu.medicalRecords?.[0]
                                const hasAllergies = med?.allergies && med.allergies.trim().length > 0

                                return (
                                    <tr key={stu.id} className="hover:bg-slate-50/60 transition-colors">
                                        <td className="py-2.5 px-4">
                                            <p className="font-bold text-slate-800">
                                                {stu.firstName} {stu.lastName}
                                            </p>
                                            <span className="text-[10px] text-slate-400 sm:hidden">
                                                {stu.enrollments?.[0]?.course?.name || 'S/Sala'}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-4 text-slate-500 hidden sm:table-cell">
                                            {stu.enrollments?.[0]?.course?.name || '---'}
                                        </td>
                                        <td className="py-2.5 px-4">
                                            <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                                {med?.bloodType || 'S/D'}
                                            </span>
                                        </td>
                                        <td className="py-2.5 px-4">
                                            {hasAllergies ? (
                                                <span className="text-rose-600 font-bold inline-flex items-center gap-1 text-[11px] bg-rose-50 px-2 py-0.5 rounded-full">
                                                    <AlertTriangle className="h-3 w-3" /> {med.allergies}
                                                </span>
                                            ) : (
                                                <span className="text-emerald-600 font-medium text-[11px] inline-flex items-center gap-1">
                                                    <ShieldCheck className="h-3 w-3" /> Sin alergias
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-2.5 px-4 text-right">
                                            <Link
                                                href={`/dashboard/enrollment/students/${stu.id}`}
                                                className="inline-flex items-center gap-1 font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg text-[11px] transition-colors"
                                            >
                                                Ver Ficha <ChevronRight className="h-3 w-3" />
                                            </Link>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
