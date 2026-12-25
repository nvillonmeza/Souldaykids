'use client'

import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle, Search, UtensilsCrossed, ShieldAlert, ChevronRight, Baby } from 'lucide-react'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function AllergiesPage() {
    const [students, setStudents] = useState<any[]>([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await api.get('/students')
                const all = Array.isArray(res.data) ? res.data : []
                // Filtra solo párvulos con alergias reportadas
                setStudents(all.filter((s: any) => s.medicalRecords?.[0]?.allergies && s.medicalRecords[0].allergies.trim().length > 0))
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
            {/* Header Alerta */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Control de Alergias y Dietas</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-600 border border-rose-200">
                            {students.length} con Alergias
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
                        Protocolos de seguridad alimentaria y prevención médica en la guardería.
                    </p>
                </div>

                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                        placeholder="Buscar por niño o cédula..."
                        className="pl-9 pr-3 rounded-xl h-10 text-xs border-slate-200 bg-white shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <UtensilsCrossed className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-600">No hay alertas de alergia reportadas</p>
                    <p className="text-xs text-slate-400 mt-1">Todos los párvulos registrados cuentan con menú estándar sin restricciones.</p>
                </div>
            ) : (
                <div className="grid gap-3">
                    {filtered.map((stu) => {
                        const allergyText = stu.medicalRecords?.[0]?.allergies
                        return (
                            <Link key={stu.id} href={`/dashboard/enrollment/students/${stu.id}`} className="group">
                                <Card className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm hover:shadow-md hover:border-rose-300 transition-all duration-200">
                                    <CardContent className="p-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-xs flex-shrink-0 group-hover:scale-105 transition-transform">
                                                <ShieldAlert className="h-5 w-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-black text-slate-800 truncate group-hover:text-rose-600 transition-colors">
                                                    {stu.firstName} {stu.lastName}
                                                </p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                                                    Sala: {stu.enrollments?.[0]?.course?.name || 'Por Asignar'} &bull; Tipo: {stu.medicalRecords?.[0]?.bloodType || 'S/D'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                                            <div className="bg-rose-50 border border-rose-200/80 px-3 py-1.5 rounded-xl max-w-xs text-left sm:text-right">
                                                <span className="text-[9px] font-black uppercase tracking-wider text-rose-500 block">Restricción / Alergia:</span>
                                                <span className="text-xs font-black text-rose-700">{allergyText}</span>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
