"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import api from "@/lib/api"
import { Palette, RefreshCw, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { applyTenantTheme } from "@/lib/theme"

export default function SettingsPage() {
    const [colors, setColors] = useState({
        primary: '#2563eb',
        secondary: '#4f46e5',
        accent: '#06b6d4',
        sidebar: '#1e293b',
        sidebarText: '#94a3b8',
    })
    const [config, setConfig] = useState({
        logoUrl: '',
        phone: '',
        email: '',
        address: '',
    })
    const [formConfig, setFormConfig] = useState({
        academicYear: '2026',
        welcomeTitle: 'Compromiso y Amor en el Cuidado de tus Hijos',
        welcomeMessage: 'Agradecemos profundamente a cada familia por contar con SoulDayKids para el cuidado, desarrollo y formación de sus hijos. Asumimos el compromiso de hacer nuestro trabajo con amor incondicional hacia nuestros niños, con infinita paciencia, con todas las precauciones y protocolos de seguridad, y llenando cada día de diversión, alegría y aprendizaje significativo.',
        dataPolicyText: 'En calidad de representante legal, autorizo de manera libre y voluntaria a SOULDAYKIDS Centro de Desarrollo Infantil el tratamiento de mis datos personales y los del menor bajo mi representación, conforme a la Ley Orgánica de Protección de Datos Personales vigente en Ecuador.',
        imagePolicyText: 'Autorizo a SOULDAYKIDS – Centro de Desarrollo Infantil el uso de su imagen (fotografías y/o videos) con fines promocionales, educativos e institucionales en redes sociales y material digital o impreso. Declaro que esta autorización se otorga de manera voluntaria, respetando la integridad y derechos del menor.',
        contractTermsText: 'Declaro bajo juramento que los datos e información consignados en la presente solicitud de admisión y ficha médica son fidedignos y exactos. Acepto cumplir con el reglamento interno de convivencia, los acuerdos pedagógicos y las obligaciones administrativas y económicas correspondientes al período lectivo 2026.'
    })
    const [loading, setLoading] = useState(false)
    const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

    useEffect(() => {
        fetchCurrentSettings()
    }, [])

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 4000)
            return () => clearTimeout(timer)
        }
    }, [toast])

    const fetchCurrentSettings = async () => {
        try {
            const res = await api.get('/auth/tenant')
            const settings = res.data?.settings
            if (settings) {
                if (settings.colors) {
                    setColors(prev => ({ ...prev, ...settings.colors }))
                }
                setConfig({
                    logoUrl: settings.logoUrl || '',
                    phone: settings.contact?.phone || settings.phone || '',
                    email: settings.contact?.email || settings.email || '',
                    address: settings.contact?.address || settings.address || '',
                })
                if (settings.admissionFormConfig) {
                    setFormConfig(prev => ({
                        ...prev,
                        academicYear: settings.admissionFormConfig.academicYear || prev.academicYear,
                        welcomeTitle: settings.admissionFormConfig.welcomeTitle || prev.welcomeTitle,
                        welcomeMessage: settings.admissionFormConfig.welcomeMessage || prev.welcomeMessage,
                        dataPolicyText: settings.admissionFormConfig.dataPolicyText || prev.dataPolicyText,
                        imagePolicyText: settings.admissionFormConfig.imagePolicyText || prev.imagePolicyText,
                        contractTermsText: settings.admissionFormConfig.contractTermsText || prev.contractTermsText,
                    }))
                }
            }
        } catch (error) {
            console.error("Error al cargar la configuración:", error)
        }
    }

    const handleSave = async () => {
        setLoading(true)
        setToast(null)
        try {
            await api.put('/tenants/settings', {
                colors,
                logoUrl: config.logoUrl,
                contact: {
                    phone: config.phone,
                    email: config.email,
                    address: config.address,
                },
                // Flattened versions for compatibility
                phone: config.phone,
                email: config.email,
                address: config.address,
                admissionFormConfig: formConfig
            })

            // Aplicar tema en tiempo real sin recargar la página
            try {
                applyTenantTheme('PRESCHOOL', {
                    colors,
                    logoUrl: config.logoUrl,
                    contact: {
                        phone: config.phone,
                        email: config.email,
                        address: config.address,
                    }
                })
            } catch (themeError) {
                console.warn("Theme live update warning:", themeError)
            }

            setToast({
                type: 'success',
                message: 'Configuración y textos guardados satisfactoriamente.'
            })
        } catch (error: any) {
            console.error("Error al guardar la configuración:", error)
            setToast({
                type: 'error',
                message: error?.response?.data?.message || 'Error al guardar la configuración. Por favor, reintenta.'
            })
        } finally {
            setLoading(false)
        }
    }

    const handleReset = () => {
        setColors({
            primary: '#2563eb',
            secondary: '#4f46e5',
            accent: '#06b6d4',
            sidebar: '#1e293b',
            sidebarText: '#94a3b8',
        })
        setConfig({
            logoUrl: '',
            phone: '',
            email: '',
            address: '',
        })
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Configuración del Sistema</h2>
                <p className="text-muted-foreground">Personaliza la apariencia de tu institución</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Palette className="h-5 w-5" />
                        Información Institucional
                    </CardTitle>
                    <CardDescription>
                        Datos de contacto que se mostrarán en la web pública y en el footer
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="logoUrl">URL del Logo (Public)</Label>
                            <Input 
                                id="logoUrl"
                                value={config.logoUrl} 
                                onChange={(e) => setConfig({...config, logoUrl: e.target.value})}
                                placeholder="https://ejemplo.com/logo.png"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email de Contacto</Label>
                            <Input 
                                id="email"
                                type="email"
                                value={config.email} 
                                onChange={(e) => setConfig({...config, email: e.target.value})}
                                placeholder="info@institucion.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Teléfono / WhatsApp</Label>
                            <Input 
                                id="phone"
                                value={config.phone} 
                                onChange={(e) => setConfig({...config, phone: e.target.value})}
                                placeholder="+593 99 999 9999"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="address">Dirección Física</Label>
                            <Input 
                                id="address"
                                value={config.address} 
                                onChange={(e) => setConfig({...config, address: e.target.value})}
                                placeholder="Calle Principal 123, Ciudad"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Configuración del Formulario Público de Admisión */}
            <Card className="rounded-3xl border border-slate-200/80 shadow-sm bg-white overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-6">
                    <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center justify-between">
                        <span>Personalización del Formulario de Admisión Pública (/form)</span>
                        <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                            Año {formConfig.academicYear}
                        </span>
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 font-medium">
                        Edita los textos, mensajes de bienvenida y cláusulas legales que ven los padres al registrarse.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="space-y-1.5 md:col-span-1">
                            <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Período / Año Lectivo</Label>
                            <Input 
                                value={formConfig.academicYear}
                                onChange={(e) => setFormConfig({...formConfig, academicYear: e.target.value})}
                                placeholder="2026"
                                className="h-11 rounded-xl bg-slate-50 border-slate-200 text-xs font-bold"
                            />
                        </div>
                        <div className="space-y-1.5 md:col-span-3">
                            <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Título de Bienvenida (Pantalla 1)</Label>
                            <Input 
                                value={formConfig.welcomeTitle}
                                onChange={(e) => setFormConfig({...formConfig, welcomeTitle: e.target.value})}
                                placeholder="Compromiso y Amor en el Cuidado de tus Hijos"
                                className="h-11 rounded-xl bg-slate-50 border-slate-200 text-xs font-bold"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                            Mensaje Institucional para los Padres (Pantalla 1)
                        </Label>
                        <textarea 
                            value={formConfig.welcomeMessage}
                            onChange={(e) => setFormConfig({...formConfig, welcomeMessage: e.target.value})}
                            rows={4}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-medium text-slate-800 leading-relaxed focus:bg-white focus:ring-2 focus:ring-slate-900"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                            Texto: Tratamiento de Datos Personales (Pantalla 5)
                        </Label>
                        <textarea 
                            value={formConfig.dataPolicyText}
                            onChange={(e) => setFormConfig({...formConfig, dataPolicyText: e.target.value})}
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-medium text-slate-800 leading-relaxed focus:bg-white focus:ring-2 focus:ring-slate-900"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                            Texto: Autorización de Uso de Imagen (Pantalla 5)
                        </Label>
                        <textarea 
                            value={formConfig.imagePolicyText}
                            onChange={(e) => setFormConfig({...formConfig, imagePolicyText: e.target.value})}
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-medium text-slate-800 leading-relaxed focus:bg-white focus:ring-2 focus:ring-slate-900"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                            Texto: Cláusula Contractual y Términos de Admisión (Pantalla 6)
                        </Label>
                        <textarea 
                            value={formConfig.contractTermsText}
                            onChange={(e) => setFormConfig({...formConfig, contractTermsText: e.target.value})}
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-medium text-slate-800 leading-relaxed focus:bg-white focus:ring-2 focus:ring-slate-900"
                        />
                    </div>

                    <div className="pt-2 flex justify-end">
                        <Button 
                            onClick={handleSave} 
                            disabled={loading}
                            className="h-11 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
                        >
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            {loading ? 'Guardando...' : 'Guardar Textos de Admisión'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Palette className="h-5 w-5" />
                        Paleta de Colores Institucional
                    </CardTitle>
                    <CardDescription>
                        Personaliza los colores para reflejar la identidad de tu institución
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Primary Color */}
                        <div>
                            <Label>Color Primario</Label>
                            <div className="flex gap-2 mt-2">
                                <Input
                                    type="color"
                                    value={colors.primary}
                                    onChange={(e) => setColors({ ...colors, primary: e.target.value })}
                                    className="w-20 h-10 cursor-pointer"
                                />
                                <Input
                                    type="text"
                                    value={colors.primary}
                                    onChange={(e) => setColors({ ...colors, primary: e.target.value })}
                                    placeholder="#2563eb"
                                    className="flex-1"
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Usado en botones principales y enlaces activos
                            </p>
                        </div>

                        {/* Secondary Color */}
                        <div>
                            <Label>Color Secundario</Label>
                            <div className="flex gap-2 mt-2">
                                <Input
                                    type="color"
                                    value={colors.secondary}
                                    onChange={(e) => setColors({ ...colors, secondary: e.target.value })}
                                    className="w-20 h-10 cursor-pointer"
                                />
                                <Input
                                    type="text"
                                    value={colors.secondary}
                                    onChange={(e) => setColors({ ...colors, secondary: e.target.value })}
                                    placeholder="#4f46e5"
                                    className="flex-1"
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Usado en acentos y elementos de apoyo
                            </p>
                        </div>

                        {/* Accent Color */}
                        <div>
                            <Label>Color de Acento</Label>
                            <div className="flex gap-2 mt-2">
                                <Input
                                    type="color"
                                    value={colors.accent}
                                    onChange={(e) => setColors({ ...colors, accent: e.target.value })}
                                    className="w-20 h-10 cursor-pointer"
                                />
                                <Input
                                    type="text"
                                    value={colors.accent}
                                    onChange={(e) => setColors({ ...colors, accent: e.target.value })}
                                    placeholder="#06b6d4"
                                    className="flex-1"
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Usado en notificaciones y highlights
                            </p>
                        </div>

                        {/* Sidebar Color */}
                        <div>
                            <Label>Color del Menu Lateral</Label>
                            <div className="flex gap-2 mt-2">
                                <Input
                                    type="color"
                                    value={colors.sidebar}
                                    onChange={(e) => setColors({ ...colors, sidebar: e.target.value })}
                                    className="w-20 h-10 cursor-pointer"
                                />
                                <Input
                                    type="text"
                                    value={colors.sidebar}
                                    onChange={(e) => setColors({ ...colors, sidebar: e.target.value })}
                                    placeholder="#1e293b"
                                    className="flex-1"
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Fondo del menu de navegación lateral
                            </p>
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="border rounded-lg p-6 bg-slate-50">
                        <h4 className="text-sm font-semibold mb-4">Vista Previa</h4>
                        <div className="flex gap-3">
                            <div
                                className="h-12 flex-1 rounded flex items-center justify-center text-white font-medium"
                                style={{ backgroundColor: colors.primary }}
                            >
                                Primario
                            </div>
                            <div
                                className="h-12 flex-1 rounded flex items-center justify-center text-white font-medium"
                                style={{ backgroundColor: colors.secondary }}
                            >
                                Secundario
                            </div>
                            <div
                                className="h-12 flex-1 rounded flex items-center justify-center text-white font-medium"
                                style={{ backgroundColor: colors.accent }}
                            >
                                Acento
                            </div>
                            <div
                                className="h-12 flex-1 rounded flex items-center justify-center text-white font-medium"
                                style={{ backgroundColor: colors.sidebar }}
                            >
                                Sidebar
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 justify-end">
                        <Button
                            variant="outline"
                            onClick={handleReset}
                            className="flex items-center gap-2"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Restablecer
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="flex items-center gap-2"
                        >
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            {loading ? "Guardando..." : "Guardar Cambios"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Información</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Los colores se aplicarán inmediatamente en toda la plataforma</li>
                        <li>• Se recomienda usar colores con buen contraste para accesibilidad</li>
                        <li>• Los cambios afectarán tanto al panel web como a la aplicación móvil</li>
                        <li>• Puedes usar formato hexadecimal (#RRGGBB) para colores precisos</li>
                    </ul>
                </CardContent>
            </Card>

            {/* Toast Flotante Elegante */}
            {toast && (
                <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border text-xs font-bold transition-all duration-300 ${
                    toast.type === 'success' 
                        ? 'bg-slate-900 text-white border-emerald-500/40 shadow-emerald-500/10' 
                        : 'bg-rose-950 text-white border-rose-500/40 shadow-rose-500/10'
                }`}>
                    {toast.type === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    )}
                    <span>{toast.message}</span>
                    <button 
                        onClick={() => setToast(null)}
                        className="ml-2 text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded-md hover:bg-white/10"
                    >
                        ✕
                    </button>
                </div>
            )}
        </div>
    )
}
