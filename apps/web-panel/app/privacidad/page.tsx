'use client'

import { Shield, Eye, Lock, RefreshCw, FileText, CheckCircle2, ChevronRight, UserCheck } from 'lucide-react'

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-12 font-sans text-slate-800">
            <div className="max-w-4xl mx-auto">
                {/* Header Premium */}
                <div className="text-center mb-12">
                    <img src="/backoffice-soulday/logo.png" alt="Logo SoulDay Kids" className="h-20 mx-auto mb-6" />
                    <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Política de Privacidad</h1>
                    <p className="mt-3 text-xs font-black text-slate-400 uppercase tracking-widest">
                        Última actualización: 08 de mayo de 2026 • Aplicación Móvil e Intranet SoulDay Kids
                    </p>
                </div>

                {/* Contenido Principal */}
                <div className="bg-white rounded-[3rem] shadow-2xl p-8 md:p-16 border border-white space-y-12">
                    
                    {/* Introducción / Resumen de Google Play */}
                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col md:flex-row items-start gap-6">
                        <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-lg shrink-0">
                            <Shield size={32} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Compromiso de Privacidad y Seguridad Infantil</h2>
                            <p className="text-sm text-slate-600 leading-relaxed font-medium">
                                En <strong>SOULDAYKIDS – Centro de Desarrollo Infantil</strong>, la protección de los datos de su hijo/a es nuestra máxima prioridad. Esta política detalla de manera transparente cómo nuestra aplicación móvil recopila, procesa y protege la información personal, incluyendo fotografías, videos y reportes diarios, de acuerdo con la <strong>Ley Orgánica de Protección de Datos Personales (LOPDP)</strong> de Ecuador y las políticas para familias de <strong>Google Play</strong>.
                            </p>
                        </div>
                    </div>

                    {/* Puntos Clave */}
                    <div className="space-y-6">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 pb-3">1. Datos que Recopilamos y Procesamos</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Nuestra plataforma móvil recopila únicamente la información indispensable para mantener un canal de comunicación seguro y eficiente sobre el bienestar diario del menor:
                        </p>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex items-center gap-2 font-black text-slate-900 text-sm uppercase tracking-tight">
                                    <Eye className="text-primary h-5 w-5" /> Fotos y Videos de Actividades
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Registros visuales del niño/a durante actividades educativas y recreativas en el aula. <strong>Se manejan bajo acceso estrictamente privado</strong> para los representantes legales.
                                </p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex items-center gap-2 font-black text-slate-900 text-sm uppercase tracking-tight">
                                    <FileText className="text-primary h-5 w-5" /> Ficha de Bienestar Diario
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Información sobre alimentación, siestas, control de esfínteres, estado de ánimo y bitácoras de aprendizaje para el seguimiento pedagógico del menor.
                                </p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex items-center gap-2 font-black text-slate-900 text-sm uppercase tracking-tight">
                                    <Lock className="text-primary h-5 w-5" /> Datos del Representante
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Nombres completos, cédula de identidad, correos electrónicos y números de teléfono para la validación de identidad y contacto de emergencia.
                                </p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex items-center gap-2 font-black text-slate-900 text-sm uppercase tracking-tight">
                                    <UserCheck className="text-primary h-5 w-5" /> Información de Salud
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    Indicaciones médicas críticas, alergias alimentarias o de medicamentos necesarias para salvaguardar la integridad del menor dentro de la institución.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Uso de Contenido Multimedia */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 pb-3">2. Uso Exclusivo de Fotografías y Videos</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Reconocemos la sensibilidad de manejar material multimedia de menores. Por ello aplicamos directrices inflexibles:
                        </p>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-sm text-slate-600">
                                <CheckCircle2 className="text-emerald-500 h-5 w-5 shrink-0 mt-0.5" />
                                <span><strong>Privacidad por Diseño (Intranet Cerrada):</strong> Las fotos y videos cargados por las parvularias se transmiten únicamente al feed privado de la app de los padres autorizados del menor. Ningún tercero tiene acceso a este contenido.</span>
                            </li>
                            <li className="flex gap-3 text-sm text-slate-600">
                                <CheckCircle2 className="text-emerald-500 h-5 w-5 shrink-0 mt-0.5" />
                                <span><strong>Prohibición de Descarga Comercial:</strong> Todo el material multimedia se almacena en servidores seguros y no está indexado por motores de búsqueda, ni se utiliza con fines publicitarios externos sin un consentimiento adicional firmado físicamente.</span>
                            </li>
                            <li className="flex gap-3 text-sm text-slate-600">
                                <CheckCircle2 className="text-emerald-500 h-5 w-5 shrink-0 mt-0.5" />
                                <span><strong>Consentimiento Revocable:</strong> Los representantes pueden configurar, autorizar o restringir de manera independiente el permiso de uso de imagen desde su ficha de admisión en el sistema en cualquier momento.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Almacenamiento y Seguridad */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 pb-3">3. Seguridad, Almacenamiento y Retención de Datos</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Todos los datos se transfieren mediante conexiones cifradas seguras (HTTPS) y se almacenan en servidores con estrictos controles de acceso físico y lógico. 
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Los datos de bienestar diario, imágenes y registros del alumno se mantienen guardados únicamente durante el periodo que dure su matrícula activa en nuestra institución o según los requerimientos legales establecidos por el Ministerio de Educación de Ecuador. Una vez finalizado el año lectivo o a solicitud expresa del representante, la información no requerida legalmente será eliminada de forma definitiva.
                        </p>
                    </div>

                    {/* Derechos ARCO */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 border-b border-slate-100 pb-3">4. Derechos de Acceso, Rectificación, Cancelación y Oposición (ARCO)</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Como titular de los datos personales (y representante legal del menor), usted tiene pleno derecho a:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                            <div className="p-4 bg-slate-50 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-700 border border-slate-100">
                                Acceder y rectificar la ficha del niño
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-700 border border-slate-100">
                                Solicitar el borrado de fotos/videos
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl font-bold text-xs uppercase tracking-wider text-slate-700 border border-slate-100">
                                Revocar autorizaciones de uso de imagen
                            </div>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed pt-3">
                            Para ejercer cualquiera de estos derechos o solicitar la eliminación total de la cuenta de usuario de la app móvil, puede enviar una solicitud formal por correo electrónico a: <strong>admin@souldaykids.com</strong> o acercarse a la secretaría del centro infantil.
                        </p>
                    </div>

                    {/* Información del Desarrollador / Contacto */}
                    <div className="pt-8 border-t border-slate-100 text-center">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Contacto de Privacidad</p>
                        <p className="text-sm font-bold text-slate-800">SOULDAYKIDS – Centro de Desarrollo Infantil</p>
                        <p className="text-xs text-slate-500 mt-1">Dirección: Ecuador • Email: admin@souldaykids.com</p>
                    </div>
                </div>

                {/* Footer simple */}
                <div className="mt-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    © 2026 SoulDay Kids Academy. Todos los derechos reservados.
                </div>
            </div>
        </div>
    )
}
