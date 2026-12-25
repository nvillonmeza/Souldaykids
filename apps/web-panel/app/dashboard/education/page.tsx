'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function DaycareModuleDashboard() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/dashboard/education/students')
    }, [router])

    return (
        <div className="flex items-center justify-center min-h-[50vh] text-slate-400 font-bold animate-pulse">
            Redirigiendo a Alumnos / Párvulos...
        </div>
    )
}
