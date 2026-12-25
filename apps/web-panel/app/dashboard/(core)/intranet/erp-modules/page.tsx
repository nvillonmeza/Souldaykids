"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { 
    Users, 
    Briefcase, 
    BarChart3, 
    Database, 
    ShieldCheck, 
    ExternalLink, 
    Settings,
    ArrowRight,
    Zap
} from 'lucide-react'
import Link from 'next/link'

export default function ERPModulesPage() {
    const modules = [
        {
            title: "Recursos Humanos",
            description: "Gestión de contratos, nóminas y perfiles del staff.",
            icon: Users,
            color: "text-blue-600",
            bg: "bg-blue-50",
            link: "/dashboard/hr/staff",
            internal: true
        },
        {
            title: "Operaciones & Proyectos",
            description: "Control de tareas académicas y proyectos administrativos.",
            icon: Briefcase,
            color: "text-orange-600",
            bg: "bg-orange-50",
            link: "/dashboard/projects",
            internal: true
        },
        {
            title: "Contabilidad & Finanzas",
            description: "Facturación electrónica, reportes y balances (ERPNext).",
            icon: BarChart3,
            color: "text-green-600",
            bg: "bg-green-50",
            link: "https://souldaykids.com/erp/",
            internal: false
        },
        {
            title: "Infraestructura & Cloud",
            description: "Gestión de archivos, folders y almacenamiento intranet.",
            icon: Database,
            color: "text-purple-600",
            bg: "bg-purple-50",
            link: "/dashboard/intranet/cloud",
            internal: true
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                    Centro de Mando <span className="text-primary">ERP</span>
                </h1>
                <p className="text-slate-500 font-medium">Gestiona todos los recursos operativos de la institución desde un solo lugar.</p>
            </div>

            {/* Main Modules Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                {modules.map((mod, idx) => (
                    <Card key={idx} className="border-none shadow-lg hover:shadow-2xl transition-all duration-300 group overflow-hidden bg-white rounded-[24px]">
                        <CardContent className="p-0">
                            <div className="flex h-full">
                                <div className={`w-2 ${mod.bg.replace('bg-', 'bg-opacity-100 bg-')}`} />
                                <div className="p-6 flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`h-14 w-14 rounded-2xl ${mod.bg} flex items-center justify-center ${mod.color}`}>
                                            <mod.icon size={28} />
                                        </div>
                                        {mod.internal ? (
                                            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">Módulo Interno</span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-[10px] font-bold uppercase tracking-wider">Sistema Externo</span>
                                        )}
                                    </div>
                                    <h3 className="text-xl font-extrabold text-slate-800 mb-2">{mod.title}</h3>
                                    <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium">
                                        {mod.description}
                                    </p>
                                    
                                    {mod.internal ? (
                                        <Link 
                                            href={mod.link}
                                            className="w-full inline-flex items-center justify-between bg-slate-50 hover:bg-primary hover:text-white px-4 py-3 rounded-xl transition-all font-bold text-slate-700"
                                        >
                                            Entrar al Módulo <ArrowRight size={18} />
                                        </Link>
                                    ) : (
                                        <a 
                                            href={mod.link}
                                            target="_blank"
                                            className="w-full inline-flex items-center justify-between border-2 border-slate-100 hover:border-orange-500 hover:text-orange-600 px-4 py-3 rounded-xl transition-all font-bold text-slate-700"
                                        >
                                            Abrir Sistema Cloud <ExternalLink size={18} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Quick Stats / System Health */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-slate-900 border-none rounded-[20px] shadow-lg p-6 flex items-center gap-4 text-white">
                    <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                        <Zap size={20} fill="currentColor" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sincronización</p>
                        <p className="text-lg font-bold">Base de Datos OK</p>
                    </div>
                </Card>
                <Card className="bg-white border-2 border-slate-100 rounded-[20px] shadow-sm p-6 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <ShieldCheck size={20} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Seguridad</p>
                        <p className="text-lg font-bold">Firewall Activo</p>
                    </div>
                </Card>
                <Card className="bg-white border-2 border-slate-100 rounded-[20px] shadow-sm p-6 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <Settings size={20} />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Configuración</p>
                        <p className="font-bold flex items-center gap-1">Modo Daycare <span className="h-2 w-2 rounded-full bg-blue-500 inline-block animate-pulse" /></p>
                    </div>
                </Card>
            </div>
        </div>
    )
}
