"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import api from "../../lib/api"

export default function PublicEnrollmentForm() {
    const [currentStep, setCurrentStep] = useState(1)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [loading, setLoading] = useState(false)

    const form = useForm({
        defaultValues: {
            studentFullName: '',
            studentIdentification: '',
            studentBirthDate: '',
            studentBirthPlace: '',
            studentAddress: '',
            studentBloodType: '',
            fatherFullName: '',
            fatherEmail: '',
            motherFullName: '',
            motherEmail: '',
            financialResponsible: 'MOM',
            acceptedContract: false
        }
    })

    const onSubmit = async (values: any) => {
        setLoading(true)
        try {
            await api.post("/enrollment/public-registration", {
                ...values,
                tenantSlug: "soulday"
            })
            setIsSubmitted(true)
        } catch (error) {
            alert("Error al enviar. Por favor verifica los campos.")
        } finally {
            setLoading(false)
        }
    }

    if (isSubmitted) {
        return (
            <div style={{ padding: '100px 20px', textAlign: 'center', minHeight: '60vh' }}>
                <h1 style={{ fontSize: '40px', fontWeight: '900', color: '#10b981' }}>¡Registro Exitoso!</h1>
                <p style={{ fontSize: '18px', color: '#64748b' }}>Nos pondremos en contacto contigo muy pronto.</p>
            </div>
        )
    }

    return (
        <div style={{ backgroundColor: '#f8fafc', padding: '60px 20px', minHeight: '80vh' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: 'white', borderRadius: '40px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                <div style={{ padding: '40px', borderBottom: '1px solid #f1f5f9', textAlign: 'center', backgroundColor: '#f8fafc' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>FICHA DE INSCRIPCIÓN 2026</h2>
                    <p style={{ fontSize: '12px', fontWeight: '900', color: '#94a3b8', letterSpacing: '2px' }}>PASO {currentStep} DE 3</p>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} style={{ padding: '40px' }}>
                    
                    {currentStep === 1 && (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            <h3 style={{ fontWeight: '900', color: '#475569' }}>DATOS DEL ESTUDIANTE</h3>
                            <input {...form.register("studentFullName")} placeholder="Nombre completo del niño/a" style={inputStyle} required />
                            <input {...form.register("studentIdentification")} placeholder="Cédula de identidad" style={inputStyle} required />
                            <input type="date" {...form.register("studentBirthDate")} style={inputStyle} required />
                            <input {...form.register("studentAddress")} placeholder="Dirección domiciliaria" style={inputStyle} required />
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            <h3 style={{ fontWeight: '900', color: '#475569' }}>DATOS DE LOS PADRES</h3>
                            <input {...form.register("fatherFullName")} placeholder="Nombre del Padre" style={inputStyle} required />
                            <input {...form.register("fatherEmail")} placeholder="Email del Padre" style={inputStyle} required />
                            <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9' }} />
                            <input {...form.register("motherFullName")} placeholder="Nombre de la Madre" style={inputStyle} required />
                            <input {...form.register("motherEmail")} placeholder="Email de la Madre" style={inputStyle} required />
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div style={{ display: 'grid', gap: '20px' }}>
                            <h3 style={{ fontWeight: '900', color: '#475569' }}>FINALIZAR</h3>
                            <div style={{ backgroundColor: '#f1f5f9', padding: '20px', borderRadius: '20px' }}>
                                <label style={{ fontWeight: '700', fontSize: '14px' }}>
                                    <input type="checkbox" {...form.register("acceptedContract")} required style={{ marginRight: '10px' }} />
                                    Acepto los términos y condiciones del contrato escolar.
                                </label>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px' }}>
                        {currentStep > 1 && (
                            <button type="button" onClick={() => setCurrentStep(currentStep - 1)} style={secondaryBtn}>ANTERIOR</button>
                        )}
                        <div style={{ flex: 1 }}></div>
                        {currentStep < 3 ? (
                            <button type="button" onClick={() => setCurrentStep(currentStep + 1)} style={primaryBtn}>SIGUIENTE</button>
                        ) : (
                            <button type="submit" disabled={loading} style={finishBtn}>
                                {loading ? "ENVIANDO..." : "ENVIAR INSCRIPCIÓN"}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    )
}

const inputStyle = {
    width: '100%',
    height: '56px',
    padding: '0 20px',
    borderRadius: '16px',
    backgroundColor: '#f8fafc',
    border: '2px solid #f1f5f9',
    fontWeight: '700',
    fontSize: '15px'
}

const primaryBtn = {
    backgroundColor: '#0f172a',
    color: 'white',
    padding: '0 40px',
    height: '56px',
    borderRadius: '16px',
    fontWeight: '900',
    cursor: 'pointer',
    border: 'none'
}

const secondaryBtn = {
    backgroundColor: 'transparent',
    color: '#64748b',
    padding: '0 20px',
    height: '56px',
    fontWeight: '900',
    cursor: 'pointer',
    border: 'none'
}

const finishBtn = {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '0 40px',
    height: '56px',
    borderRadius: '16px',
    fontWeight: '900',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 10px 20px -5px rgba(16, 185, 129, 0.4)'
}
