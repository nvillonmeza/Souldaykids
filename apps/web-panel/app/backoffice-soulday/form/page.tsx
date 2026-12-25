"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { 
    User, Users, HeartPulse, ShieldCheck, 
    ChevronRight, ChevronLeft, CheckCircle2,
    Calendar, MapPin, Fingerprint, Droplets
} from "lucide-react"
import api from "@/lib/api"

const formSchema = z.object({
    // Student
    studentFullName: z.string().min(5, "Nombre completo requerido"),
    studentIdentification: z.string().min(10, "Cédula inválida"),
    studentBirthDate: z.string().min(1, "Fecha de nacimiento requerida"),
    studentBirthPlace: z.string().min(3, "Lugar de nacimiento requerido"),
    studentAddress: z.string().min(5, "Dirección requerida"),
    studentBloodType: z.string().min(1, "Tipo de sangre requerido"),
    
    // Parents
    fatherFullName: z.string().min(5, "Nombre requerido"),
    fatherIdentification: z.string().min(10, "Cédula requerida"),
    fatherCellPhone: z.string().min(10, "Celular requerido"),
    fatherEmail: z.string().email("Email inválido"),
    
    motherFullName: z.string().min(5, "Nombre requerido"),
    motherIdentification: z.string().min(10, "Cédula requerida"),
    motherCellPhone: z.string().min(10, "Celular requerido"),
    motherEmail: z.string().email("Email inválido"),
    
    financialResponsible: z.enum(["DAD", "MOM", "OTHER"]),
    
    // Medical
    hasExternalSupport: z.boolean().default(false),
    isTakingPsychotropic: z.boolean().default(false),
    acceptedContract: z.boolean().refine(val => val === true, "Debe aceptar el contrato"),
})

const STEPS = [
    { id: 1, title: "Estudiante", icon: User },
    { id: 2, title: "Familia", icon: Users },
    { id: 3, title: "Médico", icon: HeartPulse },
    { id: 4, title: "Finalizar", icon: ShieldCheck },
]

export default function PublicEnrollmentForm() {
    const [currentStep, setCurrentStep] = useState(1)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [loading, setLoading] = useState(false)

    const form = useForm<any>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            hasExternalSupport: false,
            isTakingPsychotropic: false,
            acceptedContract: false,
            financialResponsible: "MOM",
        }
    })

    const onSubmit = async (values: any) => {
        setLoading(true)
        try {
            // Este endpoint lo crearé a continuación para permitir registro público
            await api.post("/enrollment/public-registration", {
                ...values,
                tenantSlug: "soulday" // Hardcoded para este formulario específico
            })
            setIsSubmitted(true)
        } catch (error) {
            console.error(error)
            alert("Error al enviar el formulario. Por favor verifica los datos.")
        } finally {
            setLoading(false)
        }
    }

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <Card className="max-w-md w-full text-center p-8 rounded-[2rem] border-none shadow-2xl animate-in zoom-in-95 duration-500">
                    <div className="h-24 w-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                    </div>
                    <CardTitle className="text-3xl font-black text-slate-900 mb-4">¡Registro Exitoso!</CardTitle>
                    <CardDescription className="text-slate-500 font-bold text-lg leading-relaxed">
                        La información ha sido enviada a SoulDay Kids. Nos pondremos en contacto contigo muy pronto.
                    </CardDescription>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 md:p-8 font-sans">
            <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Sidebar Navigation (Desktop) */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="mb-8">
                        <img src="/logo-soulday.png" alt="Logo" className="h-16 mb-4" />
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Ficha de Inscripción</h1>
                        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Admisiones 2026</p>
                    </div>
                    
                    {STEPS.map((step) => {
                        const Icon = step.icon
                        return (
                            <div 
                                key={step.id}
                                className={`
                                    flex items-center gap-4 p-4 rounded-2xl transition-all duration-300
                                    ${currentStep === step.id ? 'bg-white shadow-lg shadow-slate-200/50 translate-x-2' : 'opacity-40 grayscale'}
                                `}
                            >
                                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${currentStep === step.id ? 'bg-violet-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Paso 0{step.id}</p>
                                    <p className="text-sm font-black text-slate-700">{step.title}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Form Area */}
                <Card className="lg:col-span-8 rounded-[2.5rem] border-none shadow-2xl bg-white overflow-hidden">
                    <CardContent className="p-8 md:p-12">
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                            
                            {currentStep === 1 && (
                                <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2 col-span-full">
                                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Nombre Completo del Niño/a</Label>
                                            <Input {...form.register("studentFullName")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Ej: Juan Pérez" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Cédula / Identificación</Label>
                                            <Input {...form.register("studentIdentification")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Fecha de Nacimiento</Label>
                                            <Input type="date" {...form.register("studentBirthDate")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Lugar de Nacimiento</Label>
                                            <Input {...form.register("studentBirthPlace")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Tipo de Sangre</Label>
                                            <Input {...form.register("studentBloodType")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Ej: ORH+" />
                                        </div>
                                        <div className="space-y-2 col-span-full">
                                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Dirección Domiciliaria</Label>
                                            <Input {...form.register("studentAddress")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
                                    <div className="space-y-4">
                                        <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase text-xs tracking-widest">
                                            <div className="h-2 w-2 bg-blue-500 rounded-full" /> Datos del Padre
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input {...form.register("fatherFullName")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Nombre completo" />
                                            <Input {...form.register("fatherIdentification")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Cédula" />
                                            <Input {...form.register("fatherEmail")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Email" />
                                            <Input {...form.register("fatherCellPhone")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Celular" />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase text-xs tracking-widest">
                                            <div className="h-2 w-2 bg-rose-500 rounded-full" /> Datos de la Madre
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <Input {...form.register("motherFullName")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Nombre completo" />
                                            <Input {...form.register("motherIdentification")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Cédula" />
                                            <Input {...form.register("motherEmail")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Email" />
                                            <Input {...form.register("motherCellPhone")} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" placeholder="Celular" />
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100">
                                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 block">Responsable Financiero</Label>
                                        <RadioGroup defaultValue="MOM" className="flex gap-4">
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="DAD" id="dad" />
                                                <Label htmlFor="dad" className="font-bold">Padre</Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="MOM" id="mom" />
                                                <Label htmlFor="mom" className="font-bold">Madre</Label>
                                            </div>
                                        </RadioGroup>
                                    </div>
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
                                    <div className="p-6 rounded-3xl bg-amber-50 border-2 border-amber-100 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Checkbox id="support" onCheckedChange={(val) => form.setValue("hasExternalSupport", val)} />
                                            <Label htmlFor="support" className="font-black text-slate-700">¿Recibe algún apoyo terapéutico externo?</Label>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Checkbox id="meds" onCheckedChange={(val) => form.setValue("isTakingPsychotropic", val)} />
                                            <Label htmlFor="meds" className="font-black text-slate-700">¿Toma algún medicamento psicotrópico?</Label>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400 italic">Nota: Si marcas alguna opción, nos pondremos en contacto para solicitar el informe correspondiente.</p>
                                </div>
                            )}

                            {currentStep === 4 && (
                                <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
                                    <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
                                        <ShieldCheck className="h-32 w-32 absolute -right-8 -bottom-8 opacity-10" />
                                        <h3 className="text-xl font-black mb-4">Declaración de Responsabilidad</h3>
                                        <p className="text-slate-300 text-sm leading-relaxed mb-6">
                                            Al enviar este formulario, declaro que toda la información proporcionada es verídica y autorizo a SoulDay Kids a procesar los datos para fines de admisión escolar.
                                        </p>
                                        <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                                            <Checkbox id="terms" onCheckedChange={(val) => form.setValue("acceptedContract", val)} />
                                            <Label htmlFor="terms" className="font-bold text-sm">Acepto los términos y condiciones del contrato de servicios educativos.</Label>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex justify-between pt-8 border-t border-slate-50">
                                <Button 
                                    type="button"
                                    variant="ghost" 
                                    disabled={currentStep === 1}
                                    onClick={() => setCurrentStep(prev => prev - 1)}
                                    className="h-14 px-8 rounded-2xl font-black text-slate-400"
                                >
                                    <ChevronLeft className="mr-2 h-4 w-4" /> ANTERIOR
                                </Button>

                                {currentStep < 4 ? (
                                    <Button 
                                        type="button"
                                        onClick={() => setCurrentStep(prev => prev + 1)}
                                        className="h-14 px-10 rounded-2xl bg-slate-900 font-black text-white shadow-xl hover:scale-105 active:scale-95 transition-all"
                                    >
                                        SIGUIENTE <ChevronRight className="ml-2 h-4 w-4" />
                                    </Button>
                                ) : (
                                    <Button 
                                        type="submit"
                                        disabled={loading}
                                        className="h-14 px-12 rounded-2xl bg-emerald-500 hover:bg-emerald-600 font-black text-white shadow-xl shadow-emerald-200/50 hover:scale-105 active:scale-95 transition-all"
                                    >
                                        {loading ? "PROCESANDO..." : "FINALIZAR INSCRIPCIÓN"}
                                    </Button>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
