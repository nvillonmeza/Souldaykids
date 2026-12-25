'use client'

import { Trash2, RotateCcw, Info } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function TrashCloudPage() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Papelera</h1>
                    <p className="text-slate-500 font-medium">Los elementos eliminados se borrarán definitivamente tras 30 días.</p>
                </div>
                <Button variant="ghost" className="text-red-500 font-bold hover:bg-red-50 rounded-xl">
                    VACIAR PAPELERA
                </Button>
            </div>

            <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white p-20 flex flex-col items-center justify-center text-center">
                <div className="h-24 w-24 bg-red-50 rounded-full flex items-center justify-center mb-6 text-red-100">
                    <Trash2 size={48} />
                </div>
                <h2 className="text-2xl font-black text-slate-800 mb-2">La papelera está vacía</h2>
                <p className="text-slate-400 font-medium max-w-sm">
                    No hay archivos ni carpetas para eliminar. ¡Buen trabajo manteniendo todo en orden!
                </p>
            </Card>

            <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl flex items-start gap-4">
                <Info className="text-amber-500 mt-1" size={24} />
                <div>
                    <h4 className="font-bold text-amber-900">Nota sobre el espacio</h4>
                    <p className="text-amber-700/70 text-sm font-medium leading-relaxed">
                        Los archivos en la papelera siguen ocupando espacio de almacenamiento hasta que se vacíe o se eliminen automáticamente.
                    </p>
                </div>
            </div>
        </div>
    )
}
