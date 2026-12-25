'use client'

import { Users, Search, FolderPlus, Info } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export default function SharedCloudPage() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Compartidos conmigo</h1>
                    <p className="text-slate-500 font-medium font-medium">Archivos compartidos por otros miembros del equipo.</p>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Buscar en compartidos..."
                        className="pl-12 rounded-2xl h-14 border-none shadow-xl shadow-slate-200/50 bg-white"
                    />
                </div>
            </div>

            <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white p-20 flex flex-col items-center justify-center text-center">
                <div className="h-24 w-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 text-blue-500">
                    <Users size={48} />
                </div>
                <h2 className="text-2xl font-black text-slate-800 mb-2">No hay archivos compartidos</h2>
                <p className="text-slate-400 font-medium max-w-sm mb-8">
                    Aquí aparecerán los documentos que otros directivos o profesores compartan contigo.
                </p>
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3 text-slate-500 text-sm font-medium border border-slate-100">
                    <Info size={18} className="text-blue-500" />
                    <span>Puedes compartir carpetas desde "Mi Unidad"</span>
                </div>
            </Card>
        </div>
    )
}
