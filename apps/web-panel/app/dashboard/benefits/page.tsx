'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Gift, ExternalLink, Star } from 'lucide-react'

export default function BenefitsPage() {
    const benefits = [
        {
            company: 'Hospital Metropolitano',
            title: 'Descuento en Pediatría',
            description: '20% de descuento en consultas pediátricas y emergencias para alumnos de Soulday Kids.',
            category: 'Salud',
            icon: '❤️'
        },
        {
            company: 'Librería Española',
            title: 'Material Escolar',
            description: '15% de descuento en toda la lista de útiles y cuentos infantiles.',
            category: 'Educación',
            icon: '📚'
        },
        {
            company: 'Club Campestre',
            title: 'Membresía Familiar',
            description: 'Tarifas preferenciales para eventos familiares y fines de semana.',
            category: 'Recreación',
            icon: '🌳'
        }
    ]

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Convenios y Beneficios</h1>
                <p className="text-slate-500 mt-1">Alianzas estratégicas para el bienestar de nuestra comunidad.</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {benefits.map((benefit, i) => (
                    <Card key={i} className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white hover:shadow-primary/10 transition-shadow">
                        <CardHeader className="p-10 pb-4">
                            <div className="flex justify-between items-start mb-6">
                                <div className="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-3xl">
                                    {benefit.icon}
                                </div>
                                <Badge className="rounded-full bg-emerald-500/10 text-emerald-600 border-none font-bold px-4">
                                    Activo
                                </Badge>
                            </div>
                            <div className="text-xs font-black text-primary uppercase tracking-widest mb-2">{benefit.company}</div>
                            <CardTitle className="text-3xl font-black text-slate-800 tracking-tight">{benefit.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-10 pt-0">
                            <p className="text-slate-600 text-lg leading-relaxed mb-8">{benefit.description}</p>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1 text-amber-500">
                                    <Star className="h-4 w-4 fill-current" />
                                    <span className="text-sm font-bold">Beneficio Exclusivo</span>
                                </div>
                                <div className="text-primary font-black flex items-center gap-2 cursor-pointer hover:underline">
                                    Ver detalles <ExternalLink className="h-4 w-4" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
