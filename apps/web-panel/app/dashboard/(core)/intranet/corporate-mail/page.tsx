"use client"

import { useState, useEffect } from "react";
import { Mail, Plus, Trash2, ExternalLink, Shield, Loader2, RefreshCw, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function CorporateMailPage() {
    const [accounts, setAccounts] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const fetchAccounts = async () => {
        setIsLoading(true);
        try {
            // Using absolute URL to reach the bridge via the main domain proxy
            const res = await fetch(`/api/mail-manager/accounts`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            if (res.ok) {
                const data = await res.json();
                setAccounts(data.accounts || []);
            }
        } catch (error) {
            console.error("Error fetching accounts:", error);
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
            alert("El correo debe ser @souldaykids.com");
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/mail-manager/accounts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    email: newEmail,
                    password: newPassword,
                    action: 'add'
                })
            });
            if (res.ok) {
                alert("Cuenta creada exitosamente");
                setNewEmail("");
                setNewPassword("");
                fetchAccounts();
            } else {
                alert("Error al crear la cuenta");
            }
        } catch (error) {
            alert("Error de conexión");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteAccount = async (email: string) => {
        if (!confirm(`¿Estás seguro de que deseas eliminar ${email}?`)) return;
        
        try {
            const res = await fetch(`/api/mail-manager/accounts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    email,
                    action: 'delete'
                })
            });
            if (res.ok) {
                alert("Cuenta eliminada");
                fetchAccounts();
            } else {
                alert("Error al eliminar");
            }
        } catch (error) {
            alert("Error de conexión");
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">
                        Gestión de <span className="text-primary">Correos Corporativos</span>
                    </h1>
                    <p className="text-slate-500 font-medium">Administra las cuentas de @souldaykids.com directamente desde tu panel.</p>
                </div>
                <div className="flex gap-4">
                    <Button 
                        variant="outline" 
                        onClick={fetchAccounts}
                        className="rounded-xl h-12 border-slate-200"
                    >
                        <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Actualizar
                    </Button>
                    <a 
                        href="https://mail.souldaykids.com" 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#1e293b] text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-black transition-all"
                    >
                        Abrir Webmail <ExternalLink size={18} />
                    </a>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Form Section */}
                <Card className="lg:col-span-1 border-none shadow-xl rounded-[24px] overflow-hidden bg-white">
                    <CardHeader className="bg-slate-50/50 p-6 border-b border-slate-100">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3">
                            <Plus size={20} />
                        </div>
                        <CardTitle className="text-xl font-bold tracking-tight">Crear Nueva Cuenta</CardTitle>
                        <CardDescription>Añade un nuevo buzón institucional.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleAddAccount} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email</label>
                                <Input 
                                    placeholder="ejemplo@souldaykids.com" 
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                    className="h-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-all font-medium"
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Contraseña</label>
                                <Input 
                                    type="password"
                                    placeholder="••••••••" 
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="h-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white transition-all font-medium"
                                    required
                                />
                            </div>
                            <Button 
                                type="submit" 
                                className="w-full h-12 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all shadow-md"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" /> : "CREAR CUENTA"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* List Section */}
                <Card className="lg:col-span-2 border-none shadow-xl rounded-[24px] overflow-hidden bg-white">
                    <CardHeader className="p-6 border-b border-slate-50">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl font-bold tracking-tight">Cuentas Activas</CardTitle>
                                <CardDescription>Tienes {accounts.length} buzones configurados.</CardDescription>
                            </div>
                            <Shield className="text-slate-100" size={32} />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-slate-50">
                            {isLoading ? (
                                <div className="p-16 text-center text-slate-400 font-bold">
                                    <Loader2 className="animate-spin mx-auto mb-3" size={24} />
                                    Conectando con el servidor...
                                </div>
                            ) : accounts.length === 0 ? (
                                <div className="p-16 text-center text-slate-400 font-medium">
                                    No hay cuentas creadas aún.
                                </div>
                            ) : accounts.map((email, idx) => (
                                <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors group">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-sm">
                                            {email.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 text-base">{email}</p>
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Activa</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            onClick={() => handleDeleteAccount(email)}
                                            className="h-10 w-10 rounded-xl text-red-400 hover:bg-red-50 hover:text-red-500 transition-all"
                                        >
                                            <Trash2 size={18} />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Footer / Technical Info */}
            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-primary/5 border border-primary/10 p-6 rounded-[24px] flex items-start gap-4">
                    <Shield className="text-primary mt-0.5 shrink-0" size={24} />
                    <div className="text-sm">
                        <h4 className="font-bold text-primary mb-1">Control Administrativo Protegido</h4>
                        <p className="text-primary/70 font-medium leading-relaxed">
                            Los cambios realizados en esta sección afectan la infraestructura de correo. 
                            La eliminación de buzones es irreversible y borra todos los mensajes almacenados.
                        </p>
                    </div>
                </div>

                <div className="bg-slate-900 text-white p-6 rounded-[24px] shadow-xl relative overflow-hidden">
                    <div className="relative z-10">
                        <h4 className="font-bold text-slate-100 flex items-center gap-2 mb-4">
                            <Settings size={18} className="text-primary" /> Parámetros de Conexión
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between border-b border-white/5 pb-2">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Servidor IMAP</span>
                                <span className="text-xs font-mono font-bold">mail.souldaykids.com</span>
                            </div>
                            <div className="flex justify-between border-b border-white/5 pb-2">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Servidor SMTP</span>
                                <span className="text-xs font-mono font-bold">mail.souldaykids.com</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cifrado SSL/TLS</span>
                                <span className="text-xs font-bold text-green-400">993 / 465 (ON)</span>
                            </div>
                        </div>
                    </div>
                    <div className="absolute -right-8 -bottom-8 opacity-10">
                        <Mail size={120} />
                    </div>
                </div>
            </div>
        </div>
    );
}
