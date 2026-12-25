"use client"

import { useState, useEffect } from "react";
import { Mail, Plus, Trash2, ExternalLink, Shield, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";

export default function MailManagementPage() {
    const [accounts, setAccounts] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const fetchAccounts = async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL || ""}/api/mail-manager`, {
                headers: {
                    'Authorization': `JWT ${localStorage.getItem('token')}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                setAccounts(data.accounts || []);
            }
        } catch (error) {
            toast.error("Error al cargar las cuentas");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const handleAddAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newEmail.includes('@souldaykids.com')) {
            toast.error("El correo debe ser @souldaykids.com");
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL || ""}/api/mail-manager`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `JWT ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    email: newEmail,
                    password: newPassword,
                    action: 'add'
                })
            });
            if (res.ok) {
                toast.success("Cuenta creada exitosamente");
                setNewEmail("");
                setNewPassword("");
                fetchAccounts();
            } else {
                toast.error("Error al crear la cuenta");
            }
        } catch (error) {
            toast.error("Error de conexión");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteAccount = async (email: string) => {
        if (!confirm(`¿Estás seguro de que deseas eliminar ${email}?`)) return;
        
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL || ""}/api/mail-manager`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `JWT ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    email,
                    action: 'delete'
                })
            });
            if (res.ok) {
                toast.success("Cuenta eliminada");
                fetchAccounts();
            } else {
                toast.error("Error al eliminar");
            }
        } catch (error) {
            toast.error("Error de conexión");
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">
                        Gestión de Correos <span className="text-[#3D5A44]">Corporativos</span>
                    </h1>
                    <p className="text-slate-500 font-medium">Administra las cuentas de @souldaykids.com directamente desde tu panel.</p>
                </div>
                <div className="flex gap-4">
                    <Button 
                        variant="outline" 
                        onClick={fetchAccounts}
                        className="rounded-2xl h-12 border-slate-200"
                    >
                        <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Actualizar
                    </Button>
                    <a 
                        href="https://mail.souldaykids.com" 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#3D5A44] text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-[#3D5A44]/20 hover:scale-105 transition-all"
                    >
                        Abrir Webmail <ExternalLink size={18} />
                    </a>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Form Section */}
                <Card className="lg:col-span-1 border-none shadow-2xl shadow-slate-200/50 rounded-[32px] overflow-hidden bg-white">
                    <CardHeader className="bg-slate-50/50 p-8 border-b border-slate-100">
                        <div className="h-12 w-12 rounded-2xl bg-[#3D5A44]/10 flex items-center justify-center text-[#3D5A44] mb-4">
                            <Plus size={24} />
                        </div>
                        <CardTitle className="text-2xl font-black tracking-tight">Crear Nueva Cuenta</CardTitle>
                        <CardDescription>Añade un nuevo buzón de correo institucional.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleAddAccount} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Email Corporativo</label>
                                <Input 
                                    placeholder="ejemplo@souldaykids.com" 
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                    className="h-14 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all text-base font-medium"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Contraseña Temporal</label>
                                <Input 
                                    type="password"
                                    placeholder="••••••••" 
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="h-14 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all text-base font-medium"
                                    required
                                />
                            </div>
                            <Button 
                                type="submit" 
                                className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black hover:bg-black transition-all shadow-lg"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" /> : "CREAR CUENTA AHORA"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* List Section */}
                <Card className="lg:col-span-2 border-none shadow-2xl shadow-slate-200/50 rounded-[32px] overflow-hidden bg-white">
                    <CardHeader className="p-8 border-b border-slate-50">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-black tracking-tight">Cuentas Activas</CardTitle>
                                <CardDescription>Tienes {accounts.length} buzones configurados.</CardDescription>
                            </div>
                            <Shield className="text-slate-200" size={40} />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-slate-50">
                            {isLoading ? (
                                <div className="p-20 text-center text-slate-400 font-bold">
                                    <Loader2 className="animate-spin mx-auto mb-4" size={32} />
                                    Cargando infraestructura...
                                </div>
                            ) : accounts.length === 0 ? (
                                <div className="p-20 text-center text-slate-400 font-bold">
                                    No hay cuentas creadas aún.
                                </div>
                            ) : accounts.map((email, idx) => (
                                <div key={idx} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 font-black">
                                            {email.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 text-lg">{email}</p>
                                            <div className="flex items-center gap-2">
                                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Activa en Servidor</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            onClick={() => handleDeleteAccount(email)}
                                            className="h-12 w-12 rounded-2xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
                                        >
                                            <Trash2 size={20} />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Security Notice */}
            <div className="bg-[#3D5A44]/5 border border-[#3D5A44]/10 p-6 rounded-3xl flex items-start gap-4">
                <Shield className="text-[#3D5A44] mt-1 shrink-0" size={24} />
                <div>
                    <h4 className="font-black text-[#3D5A44] mb-1">Aviso de Seguridad Administrativa</h4>
                    <p className="text-sm text-[#3D5A44]/70 font-medium">
                        Solo los usuarios con rol de <strong>Administrador Principal</strong> pueden realizar cambios en la infraestructura de correos. 
                        Todos los cambios son registrados en la bitácora de auditoría del sistema corporativo.
                    </p>
                </div>
            </div>
        </div>
    );
}
