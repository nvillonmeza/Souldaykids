'use client'

import { Activity, ShieldCheck, Clock, FileWarning } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export default function IncidentsPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Historial de Incidentes</h1>
                <p className="text-slate-500 font-medium">Registro cronológico de eventos y atención de primeros auxilios.</p>
            </div>

            <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-100 p-6 rounded-[2.5rem] mb-12">
                <div className="h-12 w-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <h3 className="font-black text-emerald-900">0 Incidentes reportados esta semana</h3>
                    <p className="text-emerald-700/60 text-sm font-bold">Protocolos de seguridad operando con éxito.</p>
                </div>
            </div>

            <div className="grid gap-6">
                <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-12 text-center text-slate-400">
                    <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FileWarning size={40} className="text-slate-200" />
                    </div>
                    <h2 className="text-xl font-black text-slate-800 mb-2">Historial Limpio</h2>
                    <p className="max-w-md mx-auto text-sm font-medium leading-relaxed">
                        No se han registrado reportes de incidentes médicos en los últimos 30 días.
                    </p>
                </Card>
            </div>
        </div>
    )
}
