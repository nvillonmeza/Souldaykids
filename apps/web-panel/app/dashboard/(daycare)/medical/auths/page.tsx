'use client'

import { ShieldCheck, FileKey, UserCheck, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export default function AuthsPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Autorizaciones Médicas</h1>
                <p className="text-slate-500 font-medium">Gestión de firmas de padres para administración de medicamentos y emergencias.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <Card className="border-none shadow-2xl rounded-[2.5rem] bg-slate-900 text-white overflow-hidden relative">
                    <div className="p-10 relative z-10">
                        <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white mb-6">
                            <FileKey size={28} />
                        </div>
                        <h2 className="text-2xl font-black mb-4 tracking-tight">Estatus de Firmas</h2>
                        <p className="text-slate-400 font-medium leading-relaxed mb-8">
                            El 94% de los representantes han firmado las autorizaciones anuales de transporte y salud.
                        </p>
                        <div className="flex gap-4">
                            <div className="bg-white/10 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest">Digital: 142</div>
                            <div className="bg-white/10 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest">Pendiente: 8</div>
                        </div>
                    </div>
                    <ShieldCheck size={200} className="absolute -right-20 -bottom-20 text-white/5" />
                </Card>

                <Card className="border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-slate-50 p-10 flex flex-col items-center justify-center text-center">
                    <div className="h-20 w-20 bg-amber-100 rounded-full flex items-center justify-center mb-6 text-amber-600">
                        <AlertTriangle size={40} />
                    </div>
                    <h3 className="text-xl font-black text-slate-800 mb-2">Verificación en Proceso</h3>
                    <p className="text-slate-400 font-medium max-w-xs">
                        Estamos vinculando los documentos escaneados de la matrícula 2024 a esta vista digital.
                    </p>
                </Card>
            </div>
        </div>
    )
}
