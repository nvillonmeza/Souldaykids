'use client'

import { useEffect, useState, useRef } from 'react'
import api from '@/lib/api'
import { 
    Baby, 
    User, 
    Shield, 
    CheckCircle2, 
    AlertCircle, 
    Trash2, 
    Heart, 
    ArrowRight, 
    ArrowLeft, 
    FileText, 
    Activity, 
    Home, 
    Sparkles, 
    Clock, 
    ShieldCheck, 
    Check, 
    Stethoscope,
    Phone,
    Mail,
    IdCard,
    MapPin
} from 'lucide-react'

// Componente de Notificación Flotante
const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error', onClose: () => void }) => (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300 px-4 w-full max-w-md">
        <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-md ${
            type === 'success' 
                ? 'bg-emerald-500/95 border-emerald-400 text-white' 
                : 'bg-rose-500/95 border-rose-400 text-white'
        }`}>
            {type === 'success' ? <CheckCircle2 className="h-5 w-5 flex-shrink-0" /> : <AlertCircle className="h-5 w-5 flex-shrink-0" />}
            <p className="font-bold text-xs sm:text-sm tracking-tight flex-1">{message}</p>
            <button onClick={onClose} className="text-white/80 hover:text-white text-xs font-black">✕</button>
        </div>
    </div>
)

export default function EnrollmentForm() {
    // 6 Pantallas: 1: Bienvenida, 2: Alumno, 3: Familia & Dirección, 4: Ficha Salud, 5: Autorizaciones, 6: Firma & Contrato
    const [step, setStep] = useState(1)

    // Configuración editable gestionada desde el Dashboard
    const [config, setConfig] = useState({
        welcomeTitle: 'Compromiso y Amor en el Cuidado de tus Hijos',
        welcomeMessage: 'Agradecemos profundamente a cada familia por contar con SoulDayKids para el cuidado, desarrollo y formación de sus hijos. Asumimos el compromiso de hacer nuestro trabajo con amor incondicional hacia nuestros niños, con infinita paciencia, con todas las precauciones y protocolos de seguridad, y llenando cada día de diversión, alegría y aprendizaje significativo.',
        academicYear: '2026',
        dataPolicyText: 'En calidad de representante legal, autorizo de manera libre y voluntaria a SOULDAYKIDS Centro de Desarrollo Infantil el tratamiento de mis datos personales y los del menor bajo mi representación, conforme a la Ley Orgánica de Protección de Datos Personales vigente en Ecuador.',
        imagePolicyText: 'Autorizo a SOULDAYKIDS – Centro de Desarrollo Infantil el uso de su imagen (fotografías y/o videos) con fines promocionales, educativos e institucionales en redes sociales y material digital o impreso. Declaro que esta autorización se otorga de manera voluntaria, respetando la integridad y derechos del menor.',
        contractTermsText: 'Declaro bajo juramento que los datos e información consignados en la presente solicitud de admisión y ficha médica son fidedignos y exactos. Acepto cumplir con el reglamento interno de convivencia, los acuerdos pedagógicos y las obligaciones administrativas y económicas correspondientes al período lectivo 2026.'
    })

    const [formData, setFormData] = useState({
        // Pantalla 2: Datos del Alumno
        studentFullName: '',
        studentIdentification: '',
        studentBirthDate: '',
        gender: 'Niño',
        
        // Pantalla 3: Información Familiar + Dirección
        fatherFullName: '',
        fatherIdentification: '',
        fatherCellPhone: '',
        fatherEmail: '',
        motherFullName: '',
        motherIdentification: '',
        motherCellPhone: '',
        motherEmail: '',
        studentAddress: '',
        
        // Pantalla 4: Ficha de Salud
        studentBloodType: 'O+',
        medicalObservations: '',
        pediatricianName: '',
        pediatricianPhone: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        
        // Pantalla 5: Autorizaciones
        acceptedDataTreatment: true,
        authorizeImage: true,
        
        // Pantalla 6: Términos y Firma
        acceptedContract: false,
        financialResponsible: 'DAD',
    })

    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null)
    const [loading, setLoading] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [hasDrawn, setHasDrawn] = useState(false)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isDrawing, setIsDrawing] = useState(false)

    // Cargar textos dinámicos desde backend
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('/tenants/public-settings')
                if (res.data?.admissionFormConfig) {
                    setConfig(prev => ({ ...prev, ...res.data.admissionFormConfig }))
                }
            } catch (e) {
                console.error("Error al cargar configuración del formulario", e)
            }
        }
        fetchSettings()
    }, [])

    // Helper cálculo de edad
    const calculateAge = (birthDate: string) => {
        if (!birthDate) return null
        const birth = new Date(birthDate)
        const now = new Date()
        let age = now.getFullYear() - birth.getFullYear()
        const m = now.getMonth() - birth.getMonth()
        if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
            age--
        }
        return age >= 0 ? age : 0
    }

    // Funciones del Canvas de Firma
    const startDrawing = (e: any) => {
        setIsDrawing(true)
        setHasDrawn(true)
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (ctx) {
            const rect = canvas?.getBoundingClientRect()
            const clientX = e.clientX || (e.touches && e.touches[0].clientX)
            const clientY = e.clientY || (e.touches && e.touches[0].clientY)
            const x = clientX - (rect?.left || 0)
            const y = clientY - (rect?.top || 0)
            ctx.lineWidth = 2.5
            ctx.lineCap = 'round'
            ctx.strokeStyle = '#0f172a'
            ctx.beginPath()
            ctx.moveTo(x, y)
        }
    }

    const stopDrawing = () => setIsDrawing(false)

    const draw = (e: any) => {
        if (!isDrawing || !canvasRef.current) return
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        const rect = canvas.getBoundingClientRect()
        const clientX = e.clientX || (e.touches && e.touches[0].clientX)
        const clientY = e.clientY || (e.touches && e.touches[0].clientY)
        const x = clientX - rect.left
        const y = clientY - rect.top
        ctx.lineTo(x, y)
        ctx.stroke()
    }

    const clearCanvas = () => {
        const canvas = canvasRef.current
        if (canvas) {
            const ctx = canvas.getContext('2d')
            ctx?.clearRect(0, 0, canvas.width, canvas.height)
            ctx?.beginPath()
            setHasDrawn(false)
        }
    }

    // Validaciones por pantalla antes de avanzar
    const handleNext = () => {
        if (step === 2) {
            if (!formData.studentFullName.trim()) {
                setToast({ message: 'Por favor ingresa el nombre completo del alumno.', type: 'error' })
                return
            }
            if (!formData.studentIdentification.trim()) {
                setToast({ message: 'Por favor ingresa la cédula o identificación del alumno.', type: 'error' })
                return
            }
            if (!formData.studentBirthDate) {
                setToast({ message: 'Por favor selecciona la fecha de nacimiento.', type: 'error' })
                return
            }
        }

        if (step === 3) {
            if (!formData.studentAddress.trim()) {
                setToast({ message: 'Por favor ingresa la dirección del hogar.', type: 'error' })
                return
            }
            if (!formData.fatherFullName.trim() && !formData.motherFullName.trim()) {
                setToast({ message: 'Debes completar los datos de al menos un representante (padre o madre).', type: 'error' })
                return
            }
        }

        if (step === 5) {
            if (!formData.acceptedDataTreatment) {
                setToast({ message: 'Debes aceptar la autorización de tratamiento de datos personales.', type: 'error' })
                return
            }
        }

        setStep(prev => Math.min(prev + 1, 6))
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handlePrev = () => {
        setStep(prev => Math.max(prev - 1, 1))
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // Enviar Registro
    const handleSubmit = async () => {
        if (!formData.acceptedContract) {
            setToast({ message: 'Debes aceptar los términos y condiciones del contrato de admisión.', type: 'error' })
            return
        }

        const canvas = canvasRef.current
        if (!canvas || !hasDrawn) {
            setToast({ message: 'Por favor registra tu firma digital en el recuadro.', type: 'error' })
            return
        }

        setLoading(true)
        setToast({ message: 'Procesando admisión...', type: 'success' })

        try {
            const signature = canvas.toDataURL('image/png')
            const payload = {
                ...formData,
                signature,
                period: config.academicYear,
                acceptedContract: true,
                authorizeImage: formData.authorizeImage,
                // Respaldo de notas de salud
                medicalObservations: `Tipo Sangre: ${formData.studentBloodType}. Alergias e indicaciones: ${formData.medicalObservations || 'Ninguna'}. Pediatra: ${formData.pediatricianName || 'N/A'} (${formData.pediatricianPhone || 'S/N'}). Contacto Emergencia: ${formData.emergencyContactName || 'N/A'} (${formData.emergencyContactPhone || 'S/N'}).`
            }

            await api.post('/enrollment/public-registration', payload)
            setSubmitted(true)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } catch (err: any) {
            console.error("Error al enviar registro", err)
            setToast({ message: err.response?.data?.message || 'Error al enviar el registro. Revisa los datos ingresados.', type: 'error' })
            setLoading(false)
        }
    }

    // Pantalla de Confirmación Exitosa
    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50/50 via-slate-50 to-white p-4 sm:p-6 text-center font-sans">
                <div className="max-w-lg w-full bg-white p-8 sm:p-14 rounded-[2.5rem] shadow-2xl border border-emerald-100 animate-in zoom-in-95 duration-500">
                    <div className="w-20 h-20 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/20">
                        <CheckCircle2 size={44} />
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 uppercase tracking-widest mb-3">
                        Período Lectivo {config.academicYear}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-3">
                        ¡Admisión Recibida con Éxito!
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6 font-medium">
                        La solicitud de <strong>{formData.studentFullName}</strong> ha sido registrada en el sistema de SoulDayKids. Nos pondremos en contacto contigo para coordinar los siguientes pasos.
                    </p>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left space-y-2 mb-8 text-xs">
                        <p className="font-bold text-slate-700 flex items-center gap-2">
                            <Baby className="h-4 w-4 text-emerald-600" />
                            <span>Alumno: <strong>{formData.studentFullName}</strong></span>
                        </p>
                        <p className="font-bold text-slate-700 flex items-center gap-2">
                            <IdCard className="h-4 w-4 text-emerald-600" />
                            <span>Identificación: <strong>{formData.studentIdentification}</strong></span>
                        </p>
                        <p className="font-bold text-slate-700 flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-emerald-600" />
                            <span>Sector: <strong>{formData.studentAddress}</strong></span>
                        </p>
                    </div>
                    <button 
                        onClick={() => window.location.reload()} 
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white h-14 rounded-2xl font-black uppercase tracking-wider text-xs transition-all shadow-xl shadow-slate-900/10"
                    >
                        Completar Otro Registro
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] p-3 sm:p-6 md:p-10 font-sans selection:bg-slate-900 selection:text-white">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="max-w-3xl mx-auto">
                {/* Header Institucional con Logotipo */}
                <div className="text-center mb-6 sm:mb-8">
                    <img 
                        src="/backoffice-soulday/logo.png" 
                        alt="SoulDay Kids Logo" 
                        className="h-14 sm:h-16 mx-auto mb-3 object-contain drop-shadow-sm hover:scale-105 transition-transform" 
                    />
                    <h1 className="text-2xl sm:text-4xl font-black text-slate-900 uppercase tracking-tight">
                        ADMISIÓN {config.academicYear}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 font-bold mt-1">
                        Centro de Desarrollo Infantil y Cuidado Integral
                    </p>
                </div>

                {/* Stepper Superior (Pantallas 2 a 6) */}
                {step > 1 && (
                    <div className="mb-6 px-2">
                        <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
                            <span>Paso {step - 1} de 5</span>
                            <span className="text-slate-900">
                                {step === 2 && '1. Datos del Alumno'}
                                {step === 3 && '2. Familia y Domicilio'}
                                {step === 4 && '3. Ficha de Salud'}
                                {step === 5 && '4. Autorizaciones'}
                                {step === 6 && '5. Firma y Contrato'}
                            </span>
                        </div>
                        <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-slate-900 transition-all duration-500 ease-out rounded-full"
                                style={{ width: `${((step - 1) / 5) * 100}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Tarjeta Contenedora Principal */}
                <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-xl p-5 sm:p-10 md:p-12 border border-slate-100">
                    
                    {/* ======================================================== */}
                    {/* PANTALLA 1: Bienvenida y Compromiso SoulDayKids          */}
                    {/* ======================================================== */}
                    {step === 1 && (
                        <div className="text-center space-y-6 sm:space-y-8 py-4 sm:py-6 animate-in fade-in duration-500">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-widest border border-emerald-200">
                                <Sparkles className="h-4 w-4" /> Solicitud Oficial de Matrícula
                            </div>

                            <div className="space-y-3">
                                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                                    {config.welcomeTitle}
                                </h2>
                                <div className="w-16 h-1.5 bg-emerald-500 rounded-full mx-auto" />
                            </div>

                            <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-100 text-slate-700 text-sm sm:text-base leading-relaxed font-medium text-justify sm:text-center space-y-4 shadow-inner">
                                <p>
                                    {config.welcomeMessage}
                                </p>
                            </div>

                            {/* Valores SoulDay en mini-tarjetas */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
                                    <div className="text-amber-600 font-black text-xs uppercase mb-1">Amor</div>
                                    <p className="text-[11px] text-slate-600 font-medium">Trato afectivo y entorno cálido familiar.</p>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-100">
                                    <div className="text-sky-600 font-black text-xs uppercase mb-1">Paciencia</div>
                                    <p className="text-[11px] text-slate-600 font-medium">Respeto al ritmo de cada párvulo.</p>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                                    <div className="text-emerald-600 font-black text-xs uppercase mb-1">Seguridad</div>
                                    <p className="text-[11px] text-slate-600 font-medium">Protocolos de prevención continuos.</p>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100">
                                    <div className="text-purple-600 font-black text-xs uppercase mb-1">Alegría</div>
                                    <p className="text-[11px] text-slate-600 font-medium">Diversión y aprendizaje lúdico diario.</p>
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    onClick={() => {
                                        setStep(2)
                                        window.scrollTo({ top: 0, behavior: 'smooth' })
                                    }}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-wider text-sm transition-all shadow-xl hover:shadow-2xl hover:scale-[1.02]"
                                >
                                    <span>Empezar Registro</span>
                                    <ArrowRight className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* PANTALLA 2: Datos del Alumno (Sin dirección ni salud)   */}
                    {/* ======================================================== */}
                    {step === 2 && (
                        <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-black">
                                    <Baby size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                                        Datos del Alumno
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        Identificación personal del párvulo a ingresar.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                                <div className="md:col-span-2">
                                    <Input 
                                        label="Nombre Completo del Niño / Niña *" 
                                        placeholder="Ej: Sofía Valentina Parrales Moreira"
                                        value={formData.studentFullName} 
                                        onChange={(v: string) => setFormData({...formData, studentFullName: v})} 
                                    />
                                </div>

                                <Input 
                                    label="Cédula de Identidad *" 
                                    placeholder="10 dígitos o número de pasaporte"
                                    value={formData.studentIdentification} 
                                    onChange={(v: string) => setFormData({...formData, studentIdentification: v})} 
                                />

                                <div>
                                    <Input 
                                        label="Fecha de Nacimiento *" 
                                        type="date" 
                                        value={formData.studentBirthDate} 
                                        onChange={(v: string) => setFormData({...formData, studentBirthDate: v})} 
                                    />
                                    {formData.studentBirthDate && (
                                        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-black uppercase tracking-wider border border-emerald-200">
                                            <Clock className="h-3.5 w-3.5" />
                                            <span>Edad calculada: {calculateAge(formData.studentBirthDate)} años</span>
                                        </div>
                                    )}
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider mb-2 ml-1">
                                        Género *
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {['Niño', 'Niña'].map(g => (
                                            <button
                                                type="button"
                                                key={g}
                                                onClick={() => setFormData({...formData, gender: g})}
                                                className={`h-12 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                                                    formData.gender === g
                                                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                                                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                                }`}
                                            >
                                                {g}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* PANTALLA 3: Información Familiar + Dirección de Residencia */}
                    {/* ======================================================== */}
                    {step === 3 && (
                        <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">
                                    <User size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                                        Información Familiar y Domicilio
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        Datos de contacto de los padres y lugar de residencia.
                                    </p>
                                </div>
                            </div>

                            {/* Campo de Dirección reubicado aquí */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
                                <div className="flex items-center gap-2 text-emerald-800 text-xs font-black uppercase tracking-wider">
                                    <Home className="h-4 w-4" /> Domicilio del Párvulo *
                                </div>
                                <Input 
                                    label="Dirección de Residencia Familiar (Calle, Número, Sector/Ciudad)" 
                                    placeholder="Ej: Av. Brasil N43-12 y Gaspar de Villarroel, Sector El Inca, Quito"
                                    value={formData.studentAddress} 
                                    onChange={(v: string) => setFormData({...formData, studentAddress: v})} 
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 pt-2">
                                {/* Datos del Padre */}
                                <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-4">
                                    <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                                            Datos del Padre
                                        </h4>
                                    </div>
                                    <Input 
                                        label="Nombre Completo" 
                                        placeholder="Nombre y Apellidos"
                                        value={formData.fatherFullName} 
                                        onChange={(v: string) => setFormData({...formData, fatherFullName: v})} 
                                    />
                                    <Input 
                                        label="Cédula" 
                                        placeholder="Cédula de identidad"
                                        value={formData.fatherIdentification} 
                                        onChange={(v: string) => setFormData({...formData, fatherIdentification: v})} 
                                    />
                                    <Input 
                                        label="Celular / WhatsApp" 
                                        placeholder="0999999999"
                                        value={formData.fatherCellPhone} 
                                        onChange={(v: string) => setFormData({...formData, fatherCellPhone: v})} 
                                    />
                                    <Input 
                                        label="Email" 
                                        type="email" 
                                        placeholder="padre@correo.com"
                                        value={formData.fatherEmail} 
                                        onChange={(v: string) => setFormData({...formData, fatherEmail: v})} 
                                    />
                                </div>

                                {/* Datos de la Madre */}
                                <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-4">
                                    <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                                        <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
                                            Datos de la Madre
                                        </h4>
                                    </div>
                                    <Input 
                                        label="Nombre Completo" 
                                        placeholder="Nombre y Apellidos"
                                        value={formData.motherFullName} 
                                        onChange={(v: string) => setFormData({...formData, motherFullName: v})} 
                                    />
                                    <Input 
                                        label="Cédula" 
                                        placeholder="Cédula de identidad"
                                        value={formData.motherIdentification} 
                                        onChange={(v: string) => setFormData({...formData, motherIdentification: v})} 
                                    />
                                    <Input 
                                        label="Celular / WhatsApp" 
                                        placeholder="0999999999"
                                        value={formData.motherCellPhone} 
                                        onChange={(v: string) => setFormData({...formData, motherCellPhone: v})} 
                                    />
                                    <Input 
                                        label="Email" 
                                        type="email" 
                                        placeholder="madre@correo.com"
                                        value={formData.motherEmail} 
                                        onChange={(v: string) => setFormData({...formData, motherEmail: v})} 
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* PANTALLA 4: Ficha de Salud Completa                      */}
                    {/* ======================================================== */}
                    {step === 4 && (
                        <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-black">
                                    <Stethoscope size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                                        Ficha de Salud y Bienestar Infantil
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        Información médica clave para asegurar el cuidado seguro de tu hijo/a.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                                <div>
                                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider mb-2 ml-1">
                                        Tipo de Sangre *
                                    </label>
                                    <select
                                        value={formData.studentBloodType}
                                        onChange={(e) => setFormData({...formData, studentBloodType: e.target.value})}
                                        className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-slate-900"
                                    >
                                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bt => (
                                            <option key={bt} value={bt}>{bt}</option>
                                        ))}
                                    </select>
                                </div>

                                <Input 
                                    label="Pediatra de Cabecera (Opcional)" 
                                    placeholder="Dr. Nombre y Apellido"
                                    value={formData.pediatricianName} 
                                    onChange={(v: string) => setFormData({...formData, pediatricianName: v})} 
                                />

                                <Input 
                                    label="Teléfono del Pediatra (Opcional)" 
                                    placeholder="0999999999"
                                    value={formData.pediatricianPhone} 
                                    onChange={(v: string) => setFormData({...formData, pediatricianPhone: v})} 
                                />

                                <Input 
                                    label="Contacto de Emergencia Adicional" 
                                    placeholder="Familiar / Persona de confianza"
                                    value={formData.emergencyContactName} 
                                    onChange={(v: string) => setFormData({...formData, emergencyContactName: v})} 
                                />

                                <div className="md:col-span-2">
                                    <Input 
                                        label="Teléfono del Contacto de Emergencia" 
                                        placeholder="0999999999"
                                        value={formData.emergencyContactPhone} 
                                        onChange={(v: string) => setFormData({...formData, emergencyContactPhone: v})} 
                                    />
                                </div>

                                <div className="md:col-span-2 space-y-2">
                                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider ml-1">
                                        Alergias (Medicamentos/Alimentos) e Indicaciones Especiales
                                    </label>
                                    <textarea 
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 min-h-[110px] focus:ring-2 focus:ring-slate-900 placeholder:text-slate-400 placeholder:font-normal leading-relaxed"
                                        placeholder="Describe detalladamente si el menor tiene alergias a la penicilina, intolerancia a la lactosa, asma, uso de inhalador o recomendaciones dietéticas especiales."
                                        value={formData.medicalObservations}
                                        onChange={(e) => setFormData({...formData, medicalObservations: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* PANTALLA 5: Autorizaciones Legales (Imagen y Datos)     */}
                    {/* ======================================================== */}
                    {step === 5 && (
                        <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black">
                                    <ShieldCheck size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                                        Consentimientos y Autorizaciones
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        Marco legal conforme a las leyes de protección de la niñez en Ecuador.
                                    </p>
                                </div>
                            </div>

                            {/* Tratamiento de Datos Personales */}
                            <div className="p-6 sm:p-7 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                                <div className="flex items-center gap-2">
                                    <Shield size={18} className="text-sky-600" />
                                    <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
                                        Tratamiento de Datos Personales *
                                    </h4>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                    {config.dataPolicyText}
                                </p>
                                <div 
                                    onClick={() => setFormData({...formData, acceptedDataTreatment: !formData.acceptedDataTreatment})}
                                    className={`p-4 rounded-2xl flex items-center gap-3 cursor-pointer transition-all border ${
                                        formData.acceptedDataTreatment
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                    }`}
                                >
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${formData.acceptedDataTreatment ? 'bg-white text-slate-900' : 'border-2 border-slate-300'}`}>
                                        {formData.acceptedDataTreatment && <Check size={16} className="stroke-[3]" />}
                                    </div>
                                    <span className="text-xs font-black uppercase tracking-wider">
                                        Acepto el Tratamiento de Datos
                                    </span>
                                </div>
                            </div>

                            {/* Autorización de Uso de Imagen */}
                            <div className="p-6 sm:p-7 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                                <div className="flex items-center gap-2">
                                    <Shield size={18} className="text-emerald-600" />
                                    <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
                                        Autorización de Uso de Imagen
                                    </h4>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                    {config.imagePolicyText}
                                </p>
                                <div 
                                    onClick={() => setFormData({...formData, authorizeImage: !formData.authorizeImage})}
                                    className={`p-4 rounded-2xl flex items-center gap-3 cursor-pointer transition-all border ${
                                        formData.authorizeImage
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                    }`}
                                >
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${formData.authorizeImage ? 'bg-white text-slate-900' : 'border-2 border-slate-300'}`}>
                                        {formData.authorizeImage && <Check size={16} className="stroke-[3]" />}
                                    </div>
                                    <span className="text-xs font-black uppercase tracking-wider">
                                        Acepto el Uso de Imagen
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* PANTALLA 6: Firma Digital y Términos Contractuales       */}
                    {/* ======================================================== */}
                    {step === 6 && (
                        <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black">
                                    <FileText size={22} />
                                </div>
                                <div>
                                    <h3 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                                        Firma Digital y Contrato de Admisión
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        Firma en el recuadro para validar formalmente la solicitud.
                                    </p>
                                </div>
                            </div>

                            {/* Contrato de Admisión */}
                            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2 text-slate-900 text-xs font-black uppercase tracking-wider">
                                    <FileText className="h-4 w-4 text-slate-700" />
                                    Términos Contractuales de Admisión {config.academicYear}
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                    {config.contractTermsText}
                                </p>
                                <div 
                                    onClick={() => setFormData({...formData, acceptedContract: !formData.acceptedContract})}
                                    className={`p-4 rounded-2xl flex items-center gap-3 cursor-pointer transition-all border ${
                                        formData.acceptedContract
                                            ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                    }`}
                                >
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${formData.acceptedContract ? 'bg-white text-slate-900' : 'border-2 border-slate-300'}`}>
                                        {formData.acceptedContract && <Check size={16} className="stroke-[3]" />}
                                    </div>
                                    <span className="text-xs font-black uppercase tracking-wider">
                                        He leído y acepto los términos y condiciones de admisión *
                                    </span>
                                </div>
                            </div>

                            {/* Canvas de Firma Digital */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider ml-1">
                                        Firma del Representante Legal (Dibuja con dedo o mouse) *
                                    </label>
                                    {hasDrawn && (
                                        <button
                                            type="button"
                                            onClick={clearCanvas}
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1 rounded-xl transition-colors"
                                        >
                                            <Trash2 size={13} /> Limpiar firma
                                        </button>
                                    )}
                                </div>

                                <div className="relative w-full overflow-hidden rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50/50">
                                    <canvas 
                                        ref={canvasRef}
                                        width={650}
                                        height={220}
                                        className="w-full h-44 sm:h-52 bg-white touch-none cursor-crosshair"
                                        onMouseDown={startDrawing}
                                        onMouseMove={draw}
                                        onMouseUp={stopDrawing}
                                        onMouseLeave={stopDrawing}
                                        onTouchStart={startDrawing}
                                        onTouchMove={draw}
                                        onTouchEnd={stopDrawing}
                                    />
                                    {!hasDrawn && (
                                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-slate-300 text-xs font-bold uppercase tracking-widest">
                                            Firma aquí tu rúbrica
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* Botones de Navegación Inferior (Pasos 2 a 6)             */}
                    {/* ======================================================== */}
                    {step > 1 && (
                        <div className="mt-10 sm:mt-12 pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center gap-3">
                            <button 
                                type="button"
                                onClick={handlePrev} 
                                className="w-full sm:w-auto px-6 h-13 sm:h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Anterior</span>
                            </button>

                            {step < 6 ? (
                                <button 
                                    type="button"
                                    onClick={handleNext} 
                                    className="w-full sm:flex-1 h-13 sm:h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-wider text-xs transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2 hover:scale-[1.01]"
                                >
                                    <span>Continuar</span>
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            ) : (
                                <button 
                                    type="button"
                                    onClick={handleSubmit} 
                                    disabled={loading} 
                                    className="w-full sm:flex-1 h-13 sm:h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider text-xs transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 disabled:opacity-50 hover:scale-[1.01]"
                                >
                                    {loading ? (
                                        <span>Enviando Registro...</span>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="h-4 w-4" />
                                            <span>Finalizar y Enviar Admisión</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    )}

                </div>

                {/* Footer Discreto */}
                <div className="text-center mt-6 text-slate-400 text-[11px] font-medium">
                    &copy; {config.academicYear} SoulDay Kids &bull; Todos los derechos reservados.
                </div>
            </div>
        </div>
    )
}

function Input({ label, value, onChange, type = 'text', placeholder }: any) {
    return (
        <div className="space-y-1.5">
            <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider ml-1">
                {label}
            </label>
            <input 
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full h-12 bg-slate-50 border border-slate-200 rounded-xl px-4 text-xs font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-all placeholder:text-slate-300 placeholder:font-normal"
            />
        </div>
    )
}
