'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
    LayoutGrid,
    Users,
    Settings,
    ChevronLeft,
    Clock,
    FileText,
    Shield,
    GraduationCap,
    Baby,
    Heart,
    ClipboardList,
    Utensils,
    UserPlus,
    CreditCard,
    MessageSquare,
    Megaphone,
    ImageIcon,
    Grid,
    Briefcase,
    Folder,
    Mail,
    ListTodo,
    BarChart3,
    Inbox,
    Send,
    Trash2,
    Plus,
    Search,
    Calendar,
    BookOpen,
    TrendingUp,
    Activity,
    ShieldCheck
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const currentSlug = localStorage.getItem('tenant-slug')
            if (!currentSlug || currentSlug === 'soulday-kids') {
                localStorage.setItem('tenant-slug', 'soulday')
            }
        }
    }, [])

    const getGuarderiaMenu = () => {
        if (pathname.includes('/hr') || pathname.includes('/intranet/users')) {
            return {
                title: "Gestión de Tías",
                color: "#1e293b",
                icon: Users,
                sections: [
                    {
                        title: "GESTIÓN DE TALENTO",
                        items: [
                            { label: 'INICIO PERSONAL', href: '/dashboard/hr', icon: Grid, exact: true },
                            { label: 'DIRECTORIO TÍAS', href: '/dashboard/intranet/users', icon: Users },
                            { label: 'ASISTENCIAS', href: '/dashboard/hr/attendance', icon: Clock },
                        ]
                    },
                    {
                        title: "ADMINISTRACIÓN",
                        items: [
                            { label: 'EXPEDIENTES RRHH', href: '/dashboard/hr/staff', icon: Shield },
                        ]
                    }
                ]
            }
        }
        if (pathname.includes('/education')) {
            return {
                title: "Cuidado y Educación",
                color: "#0ea5e9",
                icon: GraduationCap,
                sections: [
                    {
                        title: "CONTROL PEDAGÓGICO",
                        items: [
                            { label: 'INICIO GESTIÓN', href: '/dashboard/education', icon: Grid, exact: true },
                            { label: 'ALUMNOS / PÁRVULOS', href: '/dashboard/enrollment/students', icon: Baby },
                            { label: 'BITÁCORA DE CUIDADO', href: '/dashboard/preschool/daily-logs', icon: Utensils },
                        ]
                    },
                    {
                        title: "PLANIFICACIÓN",
                        items: [
                            { label: 'SALAS Y GRUPOS', href: '/dashboard/academic/courses', icon: LayoutGrid },
                            { label: 'CALENDARIO ESCOLAR', href: '/dashboard/calendar', icon: Calendar },
                        ]
                    }
                ]
            }
        }
        if (pathname.includes('/medical')) {
            return {
                title: "Bienestar Infantil",
                color: "#ec4899",
                icon: Heart,
                sections: [
                    {
                        title: "GESTIÓN DE SALUD",
                        items: [
                            { label: 'FICHAS MÉDICAS', href: '/dashboard/medical', icon: Heart, exact: true },
                            { label: 'ALERGIAS Y DIETAS', href: '/dashboard/medical/allergies', icon: Utensils },
                            { label: 'CONTROL TALLA/PESO', href: '/dashboard/medical/growth', icon: TrendingUp },
                        ]
                    },
                    {
                        title: "PROTOCOLOS",
                        items: [
                            { label: 'HISTORIAL INCIDENTES', href: '/dashboard/medical/incidents', icon: Activity },
                            { label: 'AUTORIZACIONES', href: '/dashboard/medical/auths', icon: ShieldCheck },
                        ]
                    }
                ]
            }
        }
        if (pathname.includes('/projects') || pathname.includes('/tasks')) {
            return {
                title: "Proyectos Internos",
                color: "#8b5cf6",
                icon: Briefcase,
                sections: [
                    {
                        title: "PLANIFICACIÓN",
                        items: [
                            { label: 'INICIO PROYECTOS', href: '/dashboard/projects', icon: Grid, exact: true },
                            { label: 'TABLERO TAREAS', href: '/dashboard/tasks', icon: ListTodo },
                        ]
                    }
                ]
            }
        }
        if (pathname.includes('/web-admin')) {
            return {
                title: "Canales Digitales",
                color: "#0ea5e9",
                icon: LayoutGrid,
                sections: [
                    {
                        title: "CONTENIDO CANALES",
                        items: [
                            { label: 'TABLERO DIGITAL', href: '/dashboard/intranet/web-admin', icon: LayoutGrid, exact: true },
                            { label: 'CITAS RECIBIDAS', href: '/dashboard/intranet/web-admin/appointments', icon: Calendar },
                            { label: 'MENSAJES WEB', href: '/dashboard/intranet/web-admin/messages', icon: Mail },
                            { label: 'GESTIÓN DE CORREOS', href: '/dashboard/web-admin/mail', icon: Send },
                            { label: 'BIBLIOTECA MEDIA', href: '/dashboard/intranet/web-admin/media', icon: ImageIcon },
                        ]
                    }
                ]
            }
        }

        return {
            title: "SoulDay Kids",
            color: "#0ea5e9",
            icon: GraduationCap,
            sections: [
                {
                    title: "CONTROL PEDAGÓGICO",
                    items: [
                        { label: 'INICIO GESTIÓN', href: '/dashboard/education', icon: Grid, exact: true },
                        { label: 'ALUMNOS / PÁRVULOS', href: '/dashboard/enrollment/students', icon: Baby },
                        { label: 'BITÁCORA DE CUIDADO', href: '/dashboard/preschool/daily-logs', icon: Utensils },
                    ]
                },
                {
                    title: "BIENESTAR Y SALUD",
                    items: [
                        { label: 'FICHA MÉDICA', href: '/dashboard/medical', icon: Heart },
                        { label: 'ASISTENCIA DIARIA', href: '/dashboard/attendance', icon: ClipboardList },
                    ]
                },
                {
                    title: "ADMINISTRACIÓN",
                    items: [
                        { label: 'MATRICULACIÓN', href: '/dashboard/enrollment/matriculate', icon: UserPlus },
                        { label: 'SALAS Y GRUPOS', href: '/dashboard/academic/courses', icon: LayoutGrid },
                        { label: 'PENSIONES/COBROS', href: '/dashboard/finance/fees', icon: CreditCard },
                    ]
                },
                {
                    title: "COMUNICACIÓN",
                    items: [
                        { label: 'CARTELERA', href: '/dashboard/bulletin', icon: Megaphone },
                        { label: 'GALERÍA ACTIVIDADES', href: '/dashboard/gallery', icon: ImageIcon },
                    ]
                }
            ]
        }
    }

    const config = getGuarderiaMenu()
    const ModuleIcon = config.icon
    const isMainDashboard = pathname === '/dashboard' || pathname === '/dashboard/'

    return (
        <div className="flex min-h-screen bg-white">
            {!isMainDashboard && (
                <aside className="w-72 border-r border-slate-100 hidden md:flex flex-col flex-shrink-0 bg-white shadow-xl shadow-slate-200/20">
                    <div className="p-6 border-b border-slate-50 flex flex-col gap-4">
                        <Button
                            variant="ghost" size="sm"
                            className="w-fit -ml-2 text-slate-400 font-bold hover:bg-slate-50 rounded-xl"
                            onClick={() => router.push('/dashboard')}
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" /> Portal Principal
                        </Button>
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: config.color }}>
                                <ModuleIcon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Módulo</p>
                                <h2 className="font-black text-slate-900 tracking-tight">{config.title}</h2>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto py-6 space-y-8">
                        {pathname.includes('/mailbox') && (
                            <div className="px-10 mb-6">
                                <Button 
                                    className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black shadow-xl hover:scale-[1.02] transition-all flex gap-3 border-none"
                                    onClick={() => router.push(`${pathname}?compose=true`)}
                                >
                                    <Plus className="h-5 w-5" /> REDACTAR
                                </Button>
                            </div>
                        )}
                        {config.sections.map((section, idx) => (
                            <div key={idx} className="px-6">
                                <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 px-4">{section.title}</h3>
                                <div className="space-y-1">
                                    {section.items.map((item) => {
                                        const ItemIcon = item.icon
                                        const isActive = item.exact 
                                            ? pathname === item.href 
                                            : pathname.startsWith(item.href)

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={cn(
                                                    "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-bold text-sm",
                                                    isActive
                                                        ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                                )}
                                            >
                                                <ItemIcon className={cn("h-4 w-4", isActive ? "text-white" : "text-slate-400")} />
                                                {item.label}
                                            </Link>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-6 border-t border-slate-50 bg-slate-100/10">
                        <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Usuario Activo</p>
                            <p className="text-xs font-bold text-slate-600 truncate">Admin SoulDay V2</p>
                        </div>
                    </div>
                </aside>
            )}

            <div className="flex-1 bg-slate-50/50 overflow-y-auto">
                <main className={cn(
                    "animate-in fade-in slide-in-from-bottom-2 duration-700",
                    isMainDashboard || pathname.includes('/mailbox') ? "p-0" : "p-8 md:p-12"
                )}>
                    {children}
                </main>
            </div>
        </div>
    )
}
