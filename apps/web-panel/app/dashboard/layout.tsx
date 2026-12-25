'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import api from '@/lib/api'
import { applyTenantTheme } from '@/lib/theme'
import {
    LayoutGrid,
    Users,
    Settings,
    Shield,
    GraduationCap,
    Baby,
    Heart,
    Utensils,
    UserPlus,
    Folder,
    Mail,
    LogOut,
    Menu,
    X,
    ExternalLink,
    Home,
    QrCode
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

interface NavItem {
    label: string
    href: string
    icon: any
    exact?: boolean
    external?: boolean
    adminOnly?: boolean
}

interface NavSection {
    title: string
    items: NavItem[]
}

const NAV_SECTIONS: NavSection[] = [
    {
        title: 'PRINCIPAL',
        items: [
            { label: 'Inicio', href: '/dashboard', icon: Home, exact: true },
        ],
    },
    {
        title: 'GUARDERÍA',
        items: [
            { label: 'Alumnos / Párvulos', href: '/dashboard/education/students', icon: Baby },
            { label: 'Matriculación', href: '/dashboard/enrollment/matriculate', icon: UserPlus, adminOnly: true },
            { label: 'Salas y Grupos', href: '/dashboard/academic/courses', icon: LayoutGrid, adminOnly: true },
            { label: 'Bitácora Diaria', href: '/dashboard/preschool/daily-logs', icon: Utensils },
            { label: 'Control QR (Puerta)', href: '/dashboard/education/qr-access', icon: QrCode },
            { label: 'Salud y Alergias', href: '/dashboard/medical', icon: Heart },
        ],
    },
    {
        title: 'ACCESOS Y EQUIPO',
        items: [
            { label: 'Accesos (Padres y Tías)', href: '/dashboard/intranet/users', icon: Shield, adminOnly: true },
            { label: 'Equipo / Tías', href: '/dashboard/hr/staff', icon: Users, adminOnly: true },
            { label: 'Correos @souldaykids', href: '/dashboard/intranet/corporate-mail', icon: Mail, adminOnly: true },
        ],
    },
    {
        title: 'HERRAMIENTAS',
        items: [
            { label: 'Archivos Cloud', href: '/dashboard/intranet/cloud', icon: Folder },
            { label: 'Formulario Admisión', href: '/dashboard/settings', icon: Settings, adminOnly: true },
            { label: 'Abrir Webmail', href: 'https://mail.souldaykids.com', icon: ExternalLink, external: true },
        ],
    },
]

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const [tenant, setTenant] = useState<any>(null)
    const [user, setUser] = useState<any>(null)
    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        try {
            const stored = localStorage.getItem('user')
            if (stored) setUser(JSON.parse(stored))
        } catch (e) {
            console.error('Error loading user:', e)
        }

        const fetchTenant = async () => {
            try {
                const res = await api.get('/auth/tenant')
                const tenantData = res.data
                setTenant(tenantData)

                if (tenantData) {
                    applyTenantTheme(tenantData.educationLevel || 'PRESCHOOL', tenantData.settings)
                    document.title = tenantData.name || 'SoulDay Kids'
                }
            } catch (error) {
                console.error('Error loading tenant settings:', error)
            }
        }

        fetchTenant()
    }, [])

    // Cerrar menú móvil al navegar
    useEffect(() => {
        setMobileOpen(false)
    }, [pathname])

    const role = (user?.role || '').toUpperCase()
    const isAdmin = role === 'ADMIN' || role === 'OWNER' || role === 'ADMINISTRATOR' || !role

    const handleLogout = () => {
        localStorage.clear()
        router.push('/login')
    }

    const visibleSections = NAV_SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((item) => !item.adminOnly || isAdmin),
    })).filter((section) => section.items.length > 0)

    const isItemActive = (item: NavItem) => {
        if (item.external) return false
        if (item.exact) {
            return pathname === item.href || pathname === `${item.href}/`
        }
        return pathname.startsWith(item.href)
    }

    const renderSidebarContent = () => (
        <>
            {/* Brand Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-3">
                <Link href="/dashboard" className="flex items-center gap-3 min-w-0">
                    {tenant?.settings?.logoUrl ? (
                        <img
                            src={tenant.settings.logoUrl}
                            alt="Logo"
                            className="h-10 w-10 object-contain rounded-xl bg-slate-50 p-1 border border-slate-100 shrink-0"
                        />
                    ) : (
                        <div className="h-10 w-10 rounded-xl bg-sky-500 flex items-center justify-center text-white shadow-md shrink-0">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                    )}
                    <div className="min-w-0">
                        <h2 className="font-black text-slate-900 tracking-tight text-sm truncate">
                            {tenant?.name || 'SoulDay Kids'}
                        </h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Intranet Guardería
                        </p>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    aria-label="Cerrar menú"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Unified Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
                {visibleSections.map((section) => (
                    <div key={section.title}>
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1.5 px-3">
                            {section.title}
                        </h3>
                        <div className="space-y-0.5">
                            {section.items.map((item) => {
                                const ItemIcon = item.icon
                                const active = isItemActive(item)

                                if (item.external) {
                                    return (
                                        <a
                                            key={item.href}
                                            href={item.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl transition-all font-semibold text-[13px] text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                        >
                                            <span className="flex items-center gap-2.5 min-w-0">
                                                <ItemIcon className="h-4 w-4 text-slate-400 shrink-0" />
                                                <span className="truncate">{item.label}</span>
                                            </span>
                                            <span className="text-[10px] text-slate-300">↗</span>
                                        </a>
                                    )
                                }

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            'flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all font-semibold text-[13px]',
                                            active
                                                ? 'bg-slate-900 text-white shadow-sm'
                                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                                        )}
                                    >
                                        <ItemIcon
                                            className={cn(
                                                'h-4 w-4 shrink-0',
                                                active ? 'text-sky-400' : 'text-slate-400'
                                            )}
                                        />
                                        <span className="truncate">{item.label}</span>
                                    </Link>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User & Logout Footer */}
            <div className="p-3 border-t border-slate-100 bg-slate-50/60 space-y-2">
                <div className="px-3 py-2 rounded-xl bg-white border border-slate-200/70">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                        {role === 'OWNER' || role === 'ADMIN' ? 'Administrador' : role === 'TEACHER' ? 'Profesora / Tía' : 'Usuario'}
                    </p>
                    <p className="text-xs font-bold text-slate-800 truncate">
                        {user?.fullName || user?.email || 'Administrador'}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    Cerrar Sesión
                </button>
            </div>
        </>
    )

    return (
        <div className="flex min-h-screen bg-slate-50/50">
            {/* Desktop Fixed Sidebar */}
            <aside className="w-64 border-r border-slate-200/70 hidden md:flex flex-col flex-shrink-0 bg-white sticky top-0 h-screen">
                {renderSidebarContent()}
            </aside>

            {/* Mobile Drawer Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
                        {renderSidebarContent()}
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Mobile Top Header */}
                <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/70 px-4 h-14 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100"
                        aria-label="Abrir menú"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <span className="font-black text-slate-900 text-sm tracking-tight">
                        {tenant?.name || 'SoulDay Kids'}
                    </span>
                    <div className="w-9" />
                </header>

                <main className="flex-1 p-4 sm:p-6 md:p-8 lg:p-10 max-w-[1400px] w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    )
}
