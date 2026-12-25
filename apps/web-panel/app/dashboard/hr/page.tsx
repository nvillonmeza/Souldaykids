'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function HRDashboard() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/dashboard/hr/staff')
    }, [router])

    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-semibold text-slate-500">Cargando Directorio de Personal...</p>
        </div>
    )
}
