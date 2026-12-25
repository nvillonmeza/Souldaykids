'use client'

import { useEffect, useState, useRef } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
    Inbox, Send, Trash2, Star, 
    Search, Plus, RefreshCw, ChevronLeft, 
    MoreVertical, Reply, Forward, Paperclip,
    Archive, Mail, Tag, Filter, User,
    Clock, CheckCheck, X
} from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

export default function CorporateEmails() {
    const [folders, setFolders] = useState<any[]>([])
    const [selectedFolder, setSelectedFolder] = useState('INBOX')
    const [messages, setMessages] = useState<any[]>([])
    const [selectedMessage, setSelectedMessage] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [msgLoading, setMsgLoading] = useState(false)
    const [showCompose, setShowCompose] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const [composeData, setComposeData] = useState({
        to: '',
        subject: '',
        content: ''
    })

    useEffect(() => {
        loadInitialData()
    }, [])

    useEffect(() => {
        if (selectedFolder) {
            loadMessages(selectedFolder)
        }
    }, [selectedFolder])

    const loadInitialData = async () => {
        setLoading(true)
        try {
            const fRes = await api.get('/intranet/mail/folders')
            setFolders(fRes.data)
            await loadMessages('INBOX')
        } catch (err) {
            console.error("Error al cargar carpetas:", err)
        } finally {
            setLoading(false)
        }
    }

    const loadMessages = async (folder: string) => {
        setLoading(true)
        try {
            const mRes = await api.get(`/intranet/mail/messages?folder=${folder}`)
            setMessages(mRes.data)
        } catch (err) {
            console.error("Error al cargar mensajes:", err)
        } finally {
            setLoading(false)
        }
    }

    const fetchMessageDetail = async (uid: string) => {
        setMsgLoading(true)
        try {
            const res = await api.get(`/intranet/mail/messages/${uid}?folder=${selectedFolder}`)
            setSelectedMessage(res.data)
        } catch (err) {
            console.error("Error al cargar detalle:", err)
        } finally {
            setMsgLoading(false)
        }
    }

    const handleSend = async () => {
        if (!composeData.to || !composeData.subject) return
        try {
            await api.post('/intranet/mail/send', composeData)
            setShowCompose(false)
            setComposeData({ to: '', subject: '', content: '' })
            loadMessages(selectedFolder)
        } catch (err) {
            console.error("Error al enviar:", err)
        }
    }

    return (
        <div className="flex bg-slate-50/50 rounded-[2.5rem] overflow-hidden border border-white shadow-2xl h-[calc(100vh-140px)] animate-in fade-in duration-700">
            {/* Sidebar de Carpetas */}
            <div className="w-80 bg-white/80 backdrop-blur-xl border-r border-slate-100 flex flex-col p-6">
                <Button 
                    onClick={() => setShowCompose(true)}
                    className="w-full h-16 rounded-3xl bg-slate-900 text-white font-black shadow-xl shadow-slate-200 hover:scale-105 transition-all mb-10 flex gap-3 italic"
                >
                    <Plus className="h-5 w-5" /> REDACTAR
                </Button>

                <div className="space-y-2 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 px-4">Bandejas Principales</p>
                    {folders.map(f => {
                        const Icon = f.path.toUpperCase() === 'INBOX' ? Inbox : 
                                     f.path.toUpperCase().includes('SENT') ? Send :
                                     f.path.toUpperCase().includes('TRASH') ? Trash2 : Mail
                        return (
                            <button
                                key={f.path}
                                onClick={() => setSelectedFolder(f.path)}
                                className={cn(
                                    "w-full flex items-center justify-between p-4 rounded-2xl transition-all group font-bold",
                                    selectedFolder === f.path 
                                    ? "bg-violet-600 text-white shadow-lg shadow-violet-200 scale-105" 
                                    : "text-slate-500 hover:bg-slate-50"
                                )}
                            >
                                <div className="flex items-center gap-4">
                                    <Icon className={cn("h-5 w-5", selectedFolder === f.path ? "text-white" : "text-slate-400 group-hover:text-violet-500")} />
                                    <span className="capitalize">{f.name === 'INBOX' ? 'Recibidos' : f.name}</span>
                                </div>
                                {f.path === 'INBOX' && (
                                    <Badge className={cn("rounded-lg border-none shadow-none text-[10px] font-black", selectedFolder === f.path ? "bg-white/20 text-white" : "bg-violet-50 text-violet-600")}>
                                        12
                                    </Badge>
                                )}
                            </button>
                        )
                    })}
                </div>

                <div className="pt-6 border-t border-slate-50">
                    <div className="p-4 bg-slate-900 rounded-2xl text-white">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Servidor Activo</span>
                        </div>
                        <p className="text-xs font-bold leading-tight opacity-70">Sincronizado con mail.souldaykids.com</p>
                    </div>
                </div>
            </div>

            {/* Lista de Mensajes */}
            <div className="w-[450px] bg-white border-r border-slate-50 flex flex-col">
                <div className="p-8 border-b border-slate-50/50">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-black text-slate-900">Mensajes</h2>
                        <Button variant="ghost" size="icon" onClick={() => loadMessages(selectedFolder)} className="rounded-xl hover:bg-slate-50">
                            <RefreshCw className={cn("h-4 w-4 text-slate-400", loading && "animate-spin")} />
                        </Button>
                    </div>
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-violet-500 transition-colors" />
                        <Input 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar en el buzón..." 
                            className="h-14 pl-12 rounded-2xl border-slate-100 bg-slate-50/50 font-bold focus:bg-white transition-all border-none focus-visible:ring-2 focus-visible:ring-violet-500" 
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        Array(6).fill(0).map((_, i) => (
                            <div key={i} className="p-8 border-b border-slate-50/50 animate-pulse space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="h-4 w-32 bg-slate-100 rounded-full" />
                                    <div className="h-3 w-12 bg-slate-50 rounded-full" />
                                </div>
                                <div className="h-6 w-full bg-slate-100 rounded-xl" />
                                <div className="h-4 w-24 bg-slate-50 rounded-full" />
                            </div>
                        ))
                    ) : messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-200 p-20 text-center italic font-bold">
                            <Inbox className="h-20 w-20 mb-6 opacity-5" />
                            Parece que el buzón está vacío.
                        </div>
                    ) : (
                        messages.filter(m => m.subject.toLowerCase().includes(searchQuery.toLowerCase())).map(m => (
                            <button
                                key={m.uid}
                                onClick={() => fetchMessageDetail(m.uid)}
                                className={cn(
                                    "w-full p-8 border-b border-slate-50/50 text-left transition-all hover:bg-slate-50/80 group",
                                    selectedMessage?.uid === m.uid ? "bg-violet-50/30 border-l-4 border-l-violet-500 shadow-inner" : "",
                                    !m.isRead && "font-black"
                                )}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-violet-100 group-hover:text-violet-500 transition-all font-black text-xs">
                                            {m.from.name?.charAt(0) || m.from.address.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className={cn("text-sm truncate max-w-[180px]", !m.isRead ? "text-slate-900" : "text-slate-500")}>
                                                {m.from.name || m.from.address}
                                            </p>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest">{format(new Date(m.date), "dd MMM", { locale: es })}</p>
                                        </div>
                                    </div>
                                    {!m.isRead && <div className="h-2 w-2 rounded-full bg-violet-600 shadow-lg shadow-violet-200" />}
                                </div>
                                <h3 className={cn("text-base mb-2 line-clamp-1", !m.isRead ? "text-slate-900" : "text-slate-600")}>{m.subject || '(Sin Asunto)'}</h3>
                                <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">Ver contenido del mensaje enviado corporativamente...</p>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Detalle del Mensaje */}
            <div className="flex-1 bg-white/50 backdrop-blur-sm flex flex-col min-w-0">
                {selectedMessage ? (
                    <div className="flex flex-col h-full overflow-hidden">
                        <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-white">
                            <div className="flex items-center gap-4">
                                <Button variant="ghost" className="rounded-2xl hover:bg-slate-50 h-12 w-12" onClick={() => setSelectedMessage(null)}>
                                    <ChevronLeft className="h-6 w-6 text-slate-400" />
                                </Button>
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">{selectedMessage.subject}</h2>
                                    <div className="flex items-center gap-3 mt-2">
                                        <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] tracking-widest px-2 shadow-none uppercase">Externo</Badge>
                                        <span className="text-xs text-slate-300 font-bold">{format(new Date(selectedMessage.date), "eeee d 'de' MMMM, HH:mm", { locale: es })}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-slate-100 text-slate-400 hover:text-violet-500 hover:border-violet-100 transition-all"><Reply className="h-5 w-5" /></Button>
                                <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-slate-100 text-slate-400 hover:text-amber-500 hover:border-amber-100 transition-all"><Star className="h-5 w-5" /></Button>
                                <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-slate-100 text-slate-400 hover:text-rose-500 hover:border-rose-100 transition-all"><Trash2 className="h-5 w-5" /></Button>
                                <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-slate-100 text-slate-400 hover:text-slate-900 transition-all"><MoreVertical className="h-5 w-5" /></Button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-slate-50/30">
                            <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden p-10">
                                <div className="flex items-start justify-between mb-12 pb-10 border-b border-slate-50">
                                    <div className="flex items-center gap-6">
                                        <div className="h-16 w-16 rounded-[1.5rem] bg-slate-900 border-4 border-slate-100 flex items-center justify-center text-white text-xl font-black shadow-lg shadow-slate-200">
                                            {selectedMessage.from.name?.charAt(0) || selectedMessage.from.address.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">DE:</p>
                                            <p className="text-xl font-black text-slate-900">{selectedMessage.from.name || 'Remitente'}</p>
                                            <p className="text-sm text-slate-400 font-bold italic">{selectedMessage.from.address}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">PARA:</p>
                                        <p className="text-sm font-bold text-slate-600">{selectedMessage.to?.value.map((v:any) => v.address).join(', ')}</p>
                                    </div>
                                </div>

                                {msgLoading ? (
                                    <div className="space-y-4 animate-pulse">
                                        <div className="h-4 w-full bg-slate-50 rounded-full" />
                                        <div className="h-4 w-5/6 bg-slate-50 rounded-full" />
                                        <div className="h-4 w-4/6 bg-slate-50 rounded-full" />
                                    </div>
                                ) : (
                                    <div 
                                        className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium"
                                        dangerouslySetInnerHTML={{ __html: selectedMessage.html }}
                                    />
                                )}
                                
                                {selectedMessage.attachments?.length > 0 && (
                                    <div className="mt-16 pt-10 border-t border-slate-100">
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 mb-6 px-2 flex items-center gap-2">
                                            <Paperclip className="h-3 w-3" /> Adjuntos ({selectedMessage.attachments.length})
                                        </p>
                                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                                            {selectedMessage.attachments.map((att:any, i:number) => (
                                                <div key={i} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group">
                                                    <div className="h-12 w-12 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-violet-500 transition-colors">
                                                        <Paperclip className="h-5 w-5" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-black text-slate-900 truncate">{att.filename}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase">{(att.size / 1024).toFixed(0)} KB</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Card>

                            <div className="mt-12 flex gap-6 px-6">
                                <Button className="h-16 rounded-3xl bg-slate-900 hover:bg-slate-800 text-white flex-1 font-black gap-3 shadow-2xl hover:scale-[1.02] transition-all">
                                    <Reply className="h-5 w-5" /> RESPONDER AHORA
                                </Button>
                                <Button variant="outline" className="h-16 rounded-3xl border-slate-200 text-slate-400 hover:text-slate-900 flex-1 font-black gap-3 hover:bg-white transiton-all">
                                    <Forward className="h-5 w-5" /> REENVIAR
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-200 italic font-bold p-20 text-center">
                        <div className="h-40 w-40 rounded-[3rem] bg-white shadow-2xl flex items-center justify-center mb-10 group relative overflow-hidden">
                            <Mail className="h-20 w-20 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-all duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent" />
                        </div>
                        <h3 className="text-2xl text-slate-400 mb-2">Selecciona un correo corporativo</h3>
                        <p className="text-sm opacity-50 max-w-xs">Haz clic en cualquier mensaje de la lista para ver su contenido y gestionar la comunicación oficial.</p>
                    </div>
                )}
            </div>

            {/* Modal de Composición */}
            {showCompose && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <Card className="w-full max-w-3xl shadow-2xl rounded-[3rem] border-none animate-in zoom-in-95 duration-200 bg-white p-12 my-auto">
                        <div className="flex justify-between items-center mb-12">
                            <div>
                                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Nuevo Mensaje</h2>
                                <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest mt-2 px-1">Comunicación Oficial Soulday Kids</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setShowCompose(false)} className="rounded-2xl text-slate-300 hover:text-rose-500 h-12 w-12">
                                <X className="h-8 w-8" />
                            </Button>
                        </div>

                        <div className="space-y-10">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4">Destinatario Externo</label>
                                <Input 
                                    required
                                    value={composeData.to}
                                    onChange={(e) => setComposeData({...composeData, to: e.target.value})}
                                    placeholder="ejemplo@correo.com" 
                                    className="h-20 rounded-[1.5rem] border-slate-100 bg-slate-50/50 font-black px-8 text-xl text-slate-900 focus:bg-white transition-all ring-0 border-none shadow-sm" 
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4">Asunto del Correo</label>
                                <Input 
                                    required
                                    value={composeData.subject}
                                    onChange={(e) => setComposeData({...composeData, subject: e.target.value})}
                                    placeholder="Motivo de la comunicación..." 
                                    className="h-20 rounded-[1.5rem] border-slate-100 bg-slate-50/50 font-bold px-8 text-slate-700 focus:bg-white transition-all ring-0 border-none shadow-sm" 
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-4">Contenido del Mensaje</label>
                                <textarea 
                                    rows={10}
                                    value={composeData.content}
                                    onChange={(e) => setComposeData({...composeData, content: e.target.value})}
                                    placeholder="Escribe aquí de forma profesional..."
                                    className="w-full rounded-[2rem] border-none bg-slate-50/50 p-10 font-bold text-slate-800 focus:bg-white transition-all outline-none shadow-sm min-h-[300px]"
                                />
                            </div>

                            <div className="pt-10 flex gap-6">
                                <Button variant="ghost" className="flex-1 h-20 rounded-3xl font-black text-slate-400 hover:bg-slate-50" onClick={() => setShowCompose(false)}>DESCARTAR</Button>
                                <Button onClick={handleSend} className="flex-2 px-20 h-20 rounded-3xl bg-slate-900 font-black text-white shadow-2xl hover:scale-105 transition-all text-xl italic group">
                                    ENVIAR AHORA <Send className="h-6 w-6 ml-4 group-hover:translate-x-2 transition-transform" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}</style>
        </div>
    )
}
