'use client'

import { TrendingUp, Ruler, Scale, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function GrowthPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Control de Crecimiento</h1>
                <p className="text-slate-500 font-medium">Seguimiento antropométrico y percentiles de desarrollo.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <Card className="border-none shadow-xl rounded-[2.5rem] bg-indigo-600 text-white p-2">
                    <CardHeader className="pb-2">
                        <TrendingUp className="h-8 w-8 mb-2 opacity-50" />
                        <CardTitle className="text-xl font-black">Próxima Medición</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-black italic">MAYO 15</p>
                        <p className="text-xs font-bold opacity-70 mt-2 uppercase tracking-widest">Calendario Institucional</p>
                    </CardContent>
                </Card>

                <div className="md:col-span-2 flex items-center bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] p-12 text-center text-slate-400">
                    <div className="w-full">
                        <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Info size={40} className="text-slate-200" />
                        </div>
                        <h2 className="text-xl font-black text-slate-800 mb-2">Módulo en Sincronización</h2>
                        <p className="max-w-md mx-auto text-sm font-medium leading-relaxed">
                            Estamos migrando los datos históricos de talla y peso de los parvularios. Esta sección estará activa en la próxima actualización de Mayo.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                    { label: 'Promedio Talla', val: '92cm', icon: Ruler, color: 'text-blue-500' },
                    { label: 'Promedio Peso', val: '14.2kg', icon: Scale, color: 'text-emerald-500' }
                ].map((stat, i) => (
                    <Card key={i} className="border-none shadow-lg rounded-3xl p-6 bg-white">
                        <stat.icon className={`${stat.color} mb-3`} size={24} />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-2xl font-black text-slate-800">{stat.val}</p>
                    </Card>
                ))}
            </div>
        </div>
    )
}
