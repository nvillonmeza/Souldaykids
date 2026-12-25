'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import api from '@/lib/api'
import {
    Baby, User, Shield, Trash2, CheckCircle2,
    AlertCircle, ChevronLeft, Edit3, Save, X, Users, Heart, Phone, Mail,
    Calendar, MapPin, Droplet, Stethoscope, FileText
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

function InfoItem({ label, value }: { label: string, value: string }) {
    return (
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">{label}</p>
            <p className="text-sm font-black text-slate-800">{value || '---'}</p>
        </div>
    )
}

const calculateAge = (birthDate: string) => {
    if (!birthDate) return '---'
    const birth = new Date(birthDate)
    const now = new Date()
    let age = now.getFullYear() - birth.getFullYear()
    const m = now.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
        age--
    }
    return `${age} años`
}

export default function StudentDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    const [student, setStudent] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('profile')
    const [isEditing, setIsEditing] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [editData, setEditData] = useState<any>({})
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null)

    const fetchStudent = async () => {
        try {
            const res = await api.get(`/students/${id}`)
            setStudent(res.data)
            const date = res.data.dateOfBirth ? new Date(res.data.dateOfBirth).toISOString().split('T')[0] : ''

            const father = res.data.studentGuardians?.find((g: any) => g.relationship === 'PADRE')
            const mother = res.data.studentGuardians?.find((g: any) => g.relationship === 'MADRE')

            setEditData({
                ...res.data,
                dateOfBirth: date,
                bloodType: res.data.medicalRecord?.bloodType || 'S/N',
                allergies: res.data.medicalRecord?.allergies || '',
                fatherName: father?.guardian.user.fullName || '',
                fatherPhone: father?.guardian.identificationNumber || '',
                fatherEmail: father?.guardian.user.email || '',
                motherName: mother?.guardian.user.fullName || '',
                motherPhone: mother?.guardian.identificationNumber || '',
                motherEmail: mother?.guardian.user.email || ''
            })
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStudent()
    }, [id])

    const handleSave = async () => {
        try {
            await api.post(`/students/${id}`, editData)
            await fetchStudent()
            setIsEditing(false)
            setToast({ message: "Ficha actualizada correctamente", type: 'success' })
            setTimeout(() => setToast(null), 3000)
        } catch (err) {
            setToast({ message: "Error al guardar", type: 'error' })
        }
    }

    const handleDelete = async () => {
        try {
            await api.delete(`/students/${id}`)
            router.push('/dashboard/enrollment/matriculate')
        } catch (err) {
            setToast({ message: "Error al eliminar el alumno", type: 'error' })
            setShowDeleteConfirm(false)
        }
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return '---'
        const date = new Date(dateString.includes('T') ? dateString : dateString + 'T12:00:00')
        return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
    }

    if (loading) return <div className="p-20 text-center uppercase font-black text-slate-300 tracking-widest">Cargando...</div>
    if (!student) return <div className="p-20 text-center uppercase font-black text-red-400 tracking-widest">Estudiante no encontrado</div>

    return (
        <div className="space-y-8 pb-20">
            {toast && (
                <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-[100] px-6 py-4 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest shadow-2xl animate-in fade-in slide-in-from-top-4`}>
                    {toast.message}
                </div>
            )}

            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
                    <Card className="max-w-md w-full border-none shadow-2xl rounded-[3rem] p-10 bg-white">
                        <div className="w-16 h-16 bg-red-100 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <Trash2 size={32} />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 text-center uppercase tracking-tight mb-2">¿Eliminar Alumno?</h3>
                        <p className="text-sm text-slate-500 text-center font-medium mb-8">Esta acción eliminará todos los registros del alumno y no se puede deshacer.</p>
                        <div className="flex gap-4">
                            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest">Cancelar</Button>
                            <Button onClick={handleDelete} className="flex-1 h-14 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-black uppercase text-[10px] tracking-widest">Sí, Eliminar</Button>
                        </div>
                    </Card>
                </div>
            )}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <button onClick={() => router.back()} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                        <ChevronLeft className="h-6 w-6 text-slate-400" />
                    </button>
                    <div className="flex items-center gap-4">
                        <div className="h-20 w-20 rounded-[2rem] bg-slate-900 flex items-center justify-center text-white shadow-2xl shadow-slate-200">
                            <Baby size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">{student.firstName} {student.lastName}</h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Edad Actual: {calculateAge(student.dateOfBirth)}</p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-3">
                    {isEditing ? (
                        <>
                            <Button variant="outline" onClick={() => setIsEditing(false)} className="rounded-2xl font-black uppercase text-[10px] tracking-widest h-12"><X size={14} className="mr-2" /> Cancelar</Button>
                            <Button onClick={handleSave} className="rounded-2xl bg-slate-900 font-black uppercase text-[10px] tracking-widest h-12 px-8"><Save size={14} className="mr-2" /> Guardar Cambios</Button>
                        </>
                    ) : (
                        <>
                            <Button onClick={() => setShowDeleteConfirm(true)} className="rounded-2xl border-red-100 bg-red-50 text-red-500 hover:bg-red-100 font-black uppercase text-[10px] tracking-widest h-12 px-6"><Trash2 size={14} className="mr-2" /> Eliminar</Button>
                            <Button onClick={() => setIsEditing(true)} className="rounded-2xl bg-slate-900 font-black uppercase text-[10px] tracking-widest h-12 px-8 shadow-xl shadow-slate-200"><Edit3 size={14} className="mr-2" /> Editar Ficha</Button>
                        </>
                    )}
                </div>
            </div>

            <div className="flex gap-2 p-1 bg-slate-100 rounded-3xl w-fit">
                <button onClick={() => setActiveTab('profile')} className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'profile' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>Información General</button>
                <button onClick={() => setActiveTab('admission')} className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'admission' ? 'bg-white text-slate-900 shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>Documentos Legales</button>
            </div>

            <div className="animate-in fade-in duration-500">
                {activeTab === 'profile' && (
                    <div className="grid gap-8 lg:grid-cols-3">
                        <div className="lg:col-span-2 space-y-8">
                            <Card className="border-none shadow-2xl rounded-[3rem] p-8">
                                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-3"><User size={18} /> Datos Básicos</h3>
                                <div className="space-y-8">
                                    {isEditing ? (
                                        <>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Nombres</label><Input value={editData.firstName} onChange={(e) => setEditData({ ...editData, firstName: e.target.value })} /></div>
                                                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Apellidos</label><Input value={editData.lastName} onChange={(e) => setEditData({ ...editData, lastName: e.target.value })} /></div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Cédula</label><Input value={editData.identification} onChange={(e) => setEditData({ ...editData, identification: e.target.value })} /></div>
                                                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Nacimiento</label><Input type="date" value={editData.dateOfBirth} onChange={(e) => setEditData({ ...editData, dateOfBirth: e.target.value })} /></div>
                                                <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Género</label><select value={editData.gender} onChange={(e) => setEditData({ ...editData, gender: e.target.value })} className="w-full h-10 bg-slate-50 border border-slate-100 rounded-lg px-3 text-sm font-bold"><option value="MALE">Niño</option><option value="FEMALE">Niña</option></select></div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-8">
                                            <InfoItem label="Nacimiento" value={formatDate(student.dateOfBirth)} />
                                            <InfoItem label="Género" value={student.gender === 'MALE' ? 'Niño' : 'Niña'} />
                                            <InfoItem label="Cédula" value={student.identification} />
                                            <InfoItem label="Edad" value={calculateAge(student.dateOfBirth)} />
                                        </div>
                                    )}
                                </div>
                            </Card>

                            <Card className="border-none shadow-2xl rounded-[3rem] p-8">
                                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-3"><Heart size={18} className="text-red-500" /> Bienestar Infantil</h3>
                                <div className="space-y-6">
                                    {isEditing ? (
                                        <>
                                            <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Grupo Sanguíneo</label><Input value={editData.bloodType} onChange={(e) => setEditData({ ...editData, bloodType: e.target.value })} /></div>
                                            <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase">Alergias e Indicaciones</label><textarea value={editData.allergies} onChange={(e) => setEditData({ ...editData, allergies: e.target.value })} className="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm font-bold min-h-[120px]" /></div>
                                        </>
                                    ) : (
                                        <div className="space-y-6">
                                            <InfoItem label="Tipo de Sangre" value={student.medicalRecord?.bloodType || 'S/N'} />
                                            <InfoItem label="Indicaciones Médicas" value={student.medicalRecord?.allergies || 'Ninguna registrada'} />
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>

                        <Card className="border-none shadow-2xl rounded-[3rem] p-8 h-fit">
                            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-8 flex items-center gap-3"><Users size={18} /> Círculo Familiar</h3>
                            <div className="space-y-6">
                                {isEditing ? (
                                    <div className="space-y-10">
                                        <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                                            <h5 className="text-[10px] font-black text-primary uppercase">Datos del Padre</h5>
                                            <Input placeholder="Nombre Padre" value={editData.fatherName} onChange={(e) => setEditData({ ...editData, fatherName: e.target.value })} />
                                            <Input placeholder="Celular" value={editData.fatherPhone} onChange={(e) => setEditData({ ...editData, fatherPhone: e.target.value })} />
                                            <Input placeholder="Email" value={editData.fatherEmail} onChange={(e) => setEditData({ ...editData, fatherEmail: e.target.value })} />
                                        </div>
                                        <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                                            <h5 className="text-[10px] font-black text-primary uppercase">Datos de la Madre</h5>
                                            <Input placeholder="Nombre Madre" value={editData.motherName} onChange={(e) => setEditData({ ...editData, motherName: e.target.value })} />
                                            <Input placeholder="Celular" value={editData.motherPhone} onChange={(e) => setEditData({ ...editData, motherPhone: e.target.value })} />
                                            <Input placeholder="Email" value={editData.motherEmail} onChange={(e) => setEditData({ ...editData, motherEmail: e.target.value })} />
                                        </div>
                                    </div>
                                ) : (
                                    student.studentGuardians?.map((sg: any) => (
                                        <div key={sg.id} className="p-6 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4 transition-all hover:bg-white hover:shadow-xl">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{sg.relationship}</p>
                                                <p className="text-sm font-black text-slate-800 uppercase">{sg.guardian.user.fullName}</p>
                                            </div>
                                            <div className="flex flex-col gap-3 pt-3 border-t border-slate-200/50">
                                                <div className="flex items-center gap-3 text-slate-600">
                                                    <div className="p-2 bg-white rounded-xl shadow-sm"><Phone size={14} className="text-primary" /></div>
                                                    <p className="text-xs font-bold">{sg.guardian.identificationNumber || '---'}</p>
                                                </div>
                                                <div className="flex items-center gap-3 text-slate-600">
                                                    <div className="p-2 bg-white rounded-xl shadow-sm"><Mail size={14} className="text-primary" /></div>
                                                    <p className="text-xs font-bold lowercase">{sg.guardian.user.email || '---'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </div>
                )}

                {activeTab === 'admission' && (
                    <div className="grid gap-8">
                        <Card className="border-none shadow-2xl rounded-[3rem] p-12 bg-slate-900 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32" />
                            <h3 className="text-xs font-black uppercase tracking-widest mb-8 flex items-center gap-2"><Shield size={18} className="text-primary" /> Tratamiento de Datos Personales</h3>
                            <p className="text-lg font-medium leading-relaxed opacity-80 mb-12">
                                "En calidad de representante legal, autorizo de manera libre y voluntaria a SOULDAYKIDS Centro de Desarrollo Infantil el tratamiento de mis datos personales y los del menor bajo mi representación, conforme a la Ley Orgánica de Protección de Datos Personales vigente en Ecuador."
                            </p>
                            <div className={`flex items-center gap-4 p-5 rounded-2xl w-fit ${student.admission?.acceptedContract ? 'bg-white/10' : 'bg-red-500/10 text-red-300'}`}>
                                {student.admission?.acceptedContract ? <CheckCircle2 className="text-emerald-400" /> : <AlertCircle className="text-red-400" />}
                                <span className="text-xs font-black uppercase tracking-widest">
                                    {student.admission?.acceptedContract ? 'Aceptado y Firmado Digitalmente' : 'No autorizado / Pendiente'}
                                </span>
                            </div>
                        </Card>

                        <Card className="border-none shadow-2xl rounded-[3rem] p-12 bg-slate-800 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/5 rounded-full -mr-32 -mt-32" />
                            <h3 className="text-xs font-black uppercase tracking-widest mb-8 flex items-center gap-2"><Shield size={18} className="text-emerald-400" /> Autorización de Uso de Imagen</h3>
                            <p className="text-lg font-medium leading-relaxed opacity-80 mb-12">
                                "Autorizo a SOULDAYKIDS – Centro de Desarrollo Infantil el uso de su imagen (fotografías y/o videos) con fines promocionales, educativos e institucionales en redes sociales y material digital o impreso. Declaro que esta autorización se otorga de manera voluntaria, respetando la integridad y derechos del menor."
                            </p>
                            <div className={`flex items-center gap-4 p-5 rounded-2xl w-fit ${student.admission?.authorizeImage ? 'bg-white/10' : 'bg-red-500/10 text-red-300'}`}>
                                {student.admission?.authorizeImage ? <CheckCircle2 className="text-emerald-400" /> : <AlertCircle className="text-red-400" />}
                                <span className="text-xs font-black uppercase tracking-widest">
                                    {student.admission?.authorizeImage ? 'Aceptado y Autorizado' : 'No autorizado / Restringido'}
                                </span>
                            </div>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    )
}

function Button({ children, className, variant = "default", ...props }: any) {
    const base = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
    const variants = {
        default: "bg-slate-900 text-white hover:bg-slate-800",
        outline: "border border-slate-200 bg-white hover:bg-slate-100 text-slate-900"
    }
    return <button className={`${base} ${variants[variant as keyof typeof variants]} ${className}`} {...props}>{children}</button>
}
