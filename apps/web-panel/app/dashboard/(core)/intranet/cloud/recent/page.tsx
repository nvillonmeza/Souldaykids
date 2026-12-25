'use client'

import { Clock, FileText, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'

export default function RecentCloudPage() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Recientes</h1>
                <p className="text-slate-500 font-medium">Documentos abiertos o subidos en las últimas 24 horas.</p>
            </div>

            <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white p-20 flex flex-col items-center justify-center text-center">
                <div className="h-24 w-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
                    <Clock size={48} />
                </div>
                <h2 className="text-2xl font-black text-slate-800 mb-2">Sin actividad reciente</h2>
                <p className="text-slate-400 font-medium max-w-sm">
                    No has realizado cambios ni subido archivos recientemente. Los archivos nuevos aparecerán aquí automáticamente.
                </p>
            </Card>
        </div>
    )
}
