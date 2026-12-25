"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"

const API_BASE_URL = "https://souldaykids.com/api-backoffice"
const TENANT_DOMAIN = process.env.NEXT_PUBLIC_TENANT_DOMAIN

const formSchema = z.object({
    email: z.string().min(1, {
        message: "Por favor ingresa tu usuario o correo.",
    }),
    password: z.string().min(6, {
        message: "La contraseña debe tener al menos 6 caracteres.",
    }),
})

export default function LoginPage() {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true)
        setError(null)

        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(values),
            })

            if (!res.ok) {
                throw new Error("Credenciales inválidas")
            }

            const data = await res.json()
            localStorage.setItem("token", data.access_token)
            localStorage.setItem("user", JSON.stringify(data.user))

            // Verificar acceso por rol y nivel educativo (adaptado para ERPNext headless)
            const tenantHeaders: Record<string, string> = {
                "Authorization": `Bearer ${data.access_token}`,
            }
            if (TENANT_DOMAIN) {
                tenantHeaders["x-tenant-domain"] = TENANT_DOMAIN
            }

            const tenantRes = await fetch(`${API_BASE_URL}/auth/tenant`, {
                headers: {
                    ...tenantHeaders
                }
            })

            if (!tenantRes.ok) throw new Error("Error al verificar perfil de usuario")

            router.push("/dashboard")
        } catch (err: any) {
            setError(err.message || "Error al iniciar sesión. Verifica tus datos.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#FAF9F6]">
            <Card className="w-[400px] shadow-2xl shadow-[#3D5A44]/10 rounded-[40px] border-none overflow-hidden">
                <CardHeader className="text-center pt-10">
                    <div className="flex justify-center mb-8">
                        <Image 
                            src="/backoffice-soulday/logo.png" 
                            alt="SoulDay Kids Logo" 
                            width={180} 
                            height={70} 
                            className="object-contain"
                        />
                    </div>
                    <CardTitle className="text-2xl font-black text-[#1D3A2C]">Intranet Corporativa</CardTitle>
                    <CardDescription className="text-gray-500 font-medium">Gestiona tu institución de forma profesional.</CardDescription>
                </CardHeader>
                <CardContent className="pb-10">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="font-bold text-[#1D3A2C]/70">Usuario o Correo</FormLabel>
                                        <FormControl>
                                            <Input className="rounded-2xl border-[#3D5A44]/10 focus:ring-[#3D5A44] h-12" placeholder="ej: admin@souldaykids.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="font-bold text-[#1D3A2C]/70">Contraseña</FormLabel>
                                        <FormControl>
                                            <Input className="rounded-2xl border-[#3D5A44]/10 focus:ring-[#3D5A44] h-12" type="password" placeholder="******" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {error && (
                                <div className="bg-red-50 text-red-500 p-4 rounded-2xl text-xs font-bold text-center border border-red-100">{error}</div>
                            )}

                            <Button type="submit" className="w-full bg-[#3D5A44] hover:bg-[#2D4333] text-white rounded-2xl h-14 font-black transition-all shadow-xl shadow-[#3D5A44]/20" disabled={loading}>
                                {loading ? "Verificando..." : "Entrar al Dashboard"}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
                <CardFooter className="flex flex-col gap-2 pb-10 border-t border-gray-50 pt-6">
                    <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">© 2026 SoulDay Kids Academy</p>
                </CardFooter>
            </Card>
        </div>
    )
}
