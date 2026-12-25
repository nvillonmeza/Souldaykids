"use client"

import { useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"

function CallbackContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        const token = searchParams.get("token")
        if (token) {
            localStorage.setItem("token", token)
            // Redirect to dashboard, the layout will handle loading user info
            router.push("/dashboard")
        } else {
            router.push("/login?error=auth_failed")
        }
    }, [router, searchParams])

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-slate-600 font-medium">Verificando credenciales corporativas...</p>
        </div>
    )
}

export default function LoginCallbackPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Cargando...</div>}>
            <CallbackContent />
        </Suspense>
    )
}
