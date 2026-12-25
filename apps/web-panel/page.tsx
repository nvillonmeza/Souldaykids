'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { MODULES_APPS, type ModuleApp } from '@/lib/modules-config'
import { Button } from '@/components/ui/button'
import { LogOut, LayoutGrid } from 'lucide-react'

export default function DashboardLauncher() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const storedUser = localStorage.getItem("user")
        if (!storedUser) {
            router.push("/login")
            return
        }
        setUser(JSON.parse(storedUser))
    }, [router])

    const handleLogout = () => {
        localStorage.clear()
        router.push("/login")
    }

    if (!user) return <div className="flex items-center justify-center min-h-screen">Cargando Portal...</div>

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="max-w-7xl mx-auto flex justify-between items-center mb-12">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-sky-500 flex items-center justify-center text-white shadow-lg">
                        <LayoutGrid className="h-6 w-6" />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Portal SoulDay Kids</h1>
                </div>
                <Button variant="ghost" onClick={handleLogout} className="font-bold text-slate-500 hover:bg-white rounded-xl">
                    <LogOut className="h-4 w-4 mr-2" /> Salir
                </Button>
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">
                {MODULES_APPS.map((app: ModuleApp) => {
                    const Icon = app.icon
                    return (
                        <Link
                            key={app.id}
                            href={app.href}
                            className="flex flex-col items-center gap-4 group"
                        >
                            <div
                                className="h-28 w-28 rounded-3xl flex items-center justify-center text-white shadow-xl transition-all group-hover:scale-105 group-hover:-translate-y-2"
                                style={{ backgroundColor: app.color }}
                            >
                                <Icon className="h-12 w-12" />
                            </div>
                            <span className="font-bold text-slate-700 group-hover:text-blue-600">{app.title}</span>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
