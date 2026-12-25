'use client'

import { useEffect, useState, Suspense } from 'react'
import api from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
    Inbox, Send, Trash2, Star, 
    Search, RefreshCw, ChevronLeft, 
    Reply, Forward, Paperclip, Mail, X
} from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { useSearchParams, useRouter } from 'next/navigation'

function MailboxContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    
    const selectedFolder = searchParams.get('folder') || 'INBOX'
    const showCompose = searchParams.get('compose') === 'true'

    const [messages, setMessages] = useState<any[]>([])
    const [selectedMessage, setSelectedMessage] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [msgLoading, setMsgLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const [composeData, setComposeData] = useState({
        to: '',
        subject: '',
        content: ''
    })

    const setShowCompose = (val: boolean) => {
        const params = new URLSearchParams(searchParams.toString())
        if (val) params.set('compose', 'true')
        else params.delete('compose')
        router.push(`?${params.toString()}`, { scroll: false })
    }

    useEffect(() => {
        if (selectedFolder) {
            loadMessages(selectedFolder)
        }
    }, [selectedFolder])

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
        <div className="flex bg-white h-screen animate-in fade-in duration-700 overflow-hidden">
            {/* Lista de Mensajes */}
            <div className="w-[480px] bg-white border-r border-slate-50 flex flex-col shadow-sm z-10">
                <div className="p-8 border-b border-slate-50/50 bg-white/80 backdrop-blur-md sticky top-0 z-20">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 mb-1">{selectedFolder}</p>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Mensajes</h2>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => loadMessages(selectedFolder)} className="rounded-2xl h-10 w-10 hover:bg-slate-50 transition-all">
                            <RefreshCw className={cn("h-4 w-4 text-slate-300", loading && "animate-spin")} />
                        </Button>
                    </div>
                    <div className="relative group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-slate-900 transition-colors" />
                        <Input 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar en el buzón..." 
                            className="h-12 pl-12 rounded-xl border-none bg-slate-50 font-bold focus:bg-white transition-all shadow-inner ring-0 text-sm" 
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
                    {loading ? (
                        Array(6).fill(0).map((_, i) => (
                            <div key={i} className="p-10 border-b border-slate-50/50 animate-pulse space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="h-4 w-32 bg-slate-100 rounded-full" />
                                    <div className="h-3 w-12 bg-slate-50 rounded-full" />
                                </div>
                                <div className="h-6 w-full bg-slate-100 rounded-xl" />
                            </div>
                        ))
                    ) : messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-200 p-20 text-center italic font-bold">
                            <div className="h-32 w-32 rounded-[3rem] bg-slate-50 flex items-center justify-center mb-8">
                                <Inbox className="h-16 w-16 opacity-10" />
                            </div>
                            <p className="text-slate-300 tracking-tight text-sm">Buzón vacío en esta carpeta</p>
                        </div>
                    ) : (
                        messages.filter(m => m.subject.toLowerCase().includes(searchQuery.toLowerCase())).map(m => (
                            <button
                                key={m.uid}
                                onClick={() => fetchMessageDetail(m.uid)}
                                className={cn(
                                    "w-full p-10 border-b border-slate-50/30 text-left transition-all hover:bg-slate-50 group relative",
                                    selectedMessage?.uid === m.uid ? "bg-white shadow-[0_20px_50px_rgba(0,0,0,0.08)] z-10 scale-[1.03] border-none mx-3 rounded-[2.5rem] w-[calc(100%-1.5rem)] my-2" : "",
                                )}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-[1.2rem] bg-slate-900 flex items-center justify-center text-white text-xs font-black shadow-lg">
                                            {m.from.name?.charAt(0) || m.from.address.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className={cn("text-xs font-black truncate max-w-[180px] tracking-tight", !m.isRead ? "text-slate-900" : "text-slate-400")}>
                                                {m.from.name || m.from.address}
                                            </p>
                                            <p className="text-[9px] text-slate-300 font-black uppercase tracking-[0.2em]">{format(new Date(m.date), "dd MMM", { locale: es })}</p>
                                        </div>
                                    </div>
                                    {!m.isRead && <div className="h-2.5 w-2.5 rounded-full bg-slate-900 border-2 border-white shadow-lg" />}
                                </div>
                                <h3 className={cn("text-sm font-black mb-2 line-clamp-1 tracking-tight", !m.isRead ? "text-slate-900" : "text-slate-500")}>{m.subject || '(Sin Asunto)'}</h3>
                                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed font-bold">Click para abrir comunicación institucional...</p>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Detalle del Mensaje */}
            <div className="flex-1 bg-slate-50/20 backdrop-blur-sm flex flex-col min-w-0">
                {selectedMessage ? (
                    <div className="flex flex-col h-full overflow-hidden">
                        <div className="p-12 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm z-20">
                            <div className="flex items-center gap-8">
                                <Button variant="ghost" className="rounded-2xl hover:bg-slate-50 h-16 w-16" onClick={() => setSelectedMessage(null)}>
                                    <ChevronLeft className="h-10 w-10 text-slate-300" />
                                </Button>
                                <div>
                                    <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-tight max-w-2xl truncate">{selectedMessage.subject}</h2>
                                    <div className="flex items-center gap-3 mt-3">
                                        <Badge className="bg-slate-900 text-white border-none font-black text-[9px] tracking-[0.3em] px-4 py-1 shadow-none uppercase rounded-full">COMUNICADO OFICIAL</Badge>
                                        <span className="text-xs text-slate-300 font-black">{format(new Date(selectedMessage.date), "eeee d 'de' MMMM, HH:mm", { locale: es })}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <Button variant="outline" size="icon" className="h-16 w-16 rounded-2xl border-slate-100 text-slate-400 hover:text-slate-900 hover:bg-white transition-all shadow-sm"><Reply className="h-8 w-8" /></Button>
                                <Button variant="outline" size="icon" className="h-16 w-16 rounded-2xl border-slate-100 text-slate-400 hover:text-amber-500 hover:bg-white transition-all shadow-sm"><Star className="h-8 w-8" /></Button>
                                <Button variant="outline" size="icon" className="h-16 w-16 rounded-2xl border-slate-100 text-slate-400 hover:text-rose-500 hover:bg-white transition-all shadow-sm"><Trash2 className="h-8 w-8" /></Button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-16 custom-scrollbar bg-slate-50/30">
                            <Card className="border-none shadow-[0_32px_96px_-16px_rgba(0,0,0,0.06)] rounded-[4.5rem] bg-white overflow-hidden p-16">
                                <div className="flex items-start justify-between mb-20 pb-16 border-b border-slate-50">
                                    <div className="flex items-center gap-10">
                                        <div className="h-24 w-24 rounded-[2.5rem] bg-slate-900 border-[10px] border-slate-100 flex items-center justify-center text-white text-3xl font-black shadow-2xl">
                                            {selectedMessage.from.name?.charAt(0) || selectedMessage.from.address.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-3">REMITENTE</p>
                                            <p className="text-3xl font-black text-slate-900 tracking-tight">{selectedMessage.from.name || 'Remitente'}</p>
                                            <p className="text-base text-slate-400 font-bold italic">{selectedMessage.from.address}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mb-3">PARA:</p>
                                        <div className="flex flex-col gap-1 items-end">
                                            {selectedMessage.to?.value.map((v:any, idx:number) => (
                                                <Badge key={idx} variant="outline" className="rounded-full px-3 py-1 font-bold text-slate-500 border-slate-100">{v.address}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {msgLoading ? (
                                    <div className="space-y-8 animate-pulse p-4 text-slate-900">
                                        <div className="h-6 w-full bg-slate-50 rounded-full" />
                                        <div className="h-6 w-full bg-slate-50 rounded-full" />
                                        <div className="h-6 w-4/6 bg-slate-50 rounded-full" />
                                    </div>
                                ) : (
                                    <div 
                                        className="prose prose-slate max-w-none text-slate-900 leading-relaxed font-bold text-xl p-6"
                                        dangerouslySetInnerHTML={{ __html: selectedMessage.html }}
                                    />
                                )}
                                
                                {selectedMessage.attachments?.length > 0 && (
                                    <div className="mt-24 pt-16 border-t border-slate-100/50">
                                        <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 mb-10 px-6 flex items-center gap-4">
                                            <Paperclip className="h-5 w-5" /> ARCHIVOS ADJUNTOS ({selectedMessage.attachments.length})
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 px-6">
                                            {selectedMessage.attachments.map((att:any, i:number) => (
                                                <div key={i} className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center gap-6 hover:bg-white hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group shadow-sm">
                                                    <div className="h-16 w-16 rounded-2xl bg-white flex items-center justify-center text-slate-300 group-hover:text-slate-900 shadow-sm transition-colors border border-slate-50">
                                                        <Paperclip className="h-8 w-8" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-black text-slate-900 truncate tracking-tight">{att.filename}</p>
                                                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{(att.size / 1024).toFixed(0)} KB</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Card>

                            <div className="mt-20 flex gap-10 px-16">
                                <Button className="h-24 rounded-[3.5rem] bg-slate-900 hover:bg-slate-800 text-white flex-1 font-black gap-6 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] hover:scale-[1.03] transition-all text-xl italic tracking-tight">
                                    <Reply className="h-8 w-8" /> RESPONDER COMUNICADO
                                </Button>
                                <Button variant="outline" className="h-24 rounded-[3.5rem] border-slate-200 bg-white text-slate-300 hover:text-slate-900 flex-1 font-black gap-6 hover:shadow-xl transition-all text-xl italic tracking-tight border-2">
                                    <Forward className="h-8 w-8" /> REENVIAR MENSAJE
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-200 italic font-bold p-32 text-center bg-white/50 backdrop-blur-xl">
                        <div className="h-64 w-64 rounded-[5rem] bg-white shadow-[0_48px_96px_-24px_rgba(0,0,0,0.06)] flex items-center justify-center mb-16 group relative overflow-hidden transition-all hover:rotate-6 duration-700">
                            <Mail className="h-32 w-32 opacity-10 group-hover:scale-110 group-hover:opacity-20 transition-all duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-500/5 to-transparent" />
                        </div>
                        <h3 className="text-4xl text-slate-900 mb-4 font-black tracking-tighter italic">Mensajería Corporativa</h3>
                        <p className="text-lg font-bold text-slate-400 max-w-md leading-relaxed tracking-tight text-slate-900">Seleccione un correo institucional de la lista central para visualizarlo.</p>
                    </div>
                )}
            </div>

            {/* Modal de Composición */}
            {showCompose && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-3xl z-[100] flex items-center justify-center p-12 overflow-y-auto overflow-x-hidden">
                    <Card className="w-full max-w-5xl shadow-[0_64px_128px_-32px_rgba(0,0,0,0.25)] rounded-[5.5rem] border-none animate-in zoom-in-95 duration-500 bg-white p-24 my-auto relative border-t-8 border-slate-50">
                        <div className="flex justify-between items-center mb-20">
                            <div>
                                <h2 className="text-6xl font-black text-slate-900 tracking-tighter italic">Nuevo Mensaje</h2>
                                <p className="text-slate-300 font-black uppercase text-[14px] tracking-[0.5em] mt-4 px-2">CANAL OFICIAL DE COMUNICACIÓN</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setShowCompose(false)} className="rounded-[3rem] bg-slate-50 text-slate-300 hover:text-rose-500 h-24 w-24 hover:bg-rose-50 transition-all">
                                <X className="h-14 w-14" />
                            </Button>
                        </div>

                        <div className="space-y-16">
                            <div className="space-y-8">
                                <label className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-300 px-12">DESTINATARIO PROFESIONAL</label>
                                <Input 
                                    required
                                    value={composeData.to}
                                    onChange={(e) => setComposeData({...composeData, to: e.target.value})}
                                    placeholder="ejemplo@corporativo.com" 
                                    className="h-32 rounded-[3.5rem] border-none bg-slate-50 font-black px-16 text-4xl text-slate-900 focus:bg-white transition-all shadow-inner ring-0" 
                                />
                            </div>

                            <div className="space-y-8">
                                <label className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-300 px-12">ASUNTO INSTITUCIONAL</label>
                                <Input 
                                    required
                                    value={composeData.subject}
                                    onChange={(e) => setComposeData({...composeData, subject: e.target.value})}
                                    placeholder="Especifique el motivo de este comunicado..." 
                                    className="h-32 rounded-[3.5rem] border-none bg-slate-50 font-bold px-16 text-3xl text-slate-700 focus:bg-white transition-all shadow-inner ring-0" 
                                />
                            </div>

                            <div className="space-y-8">
                                <label className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-300 px-12">CUERPO DEL CORREO</label>
                                <textarea 
                                    rows={8}
                                    value={composeData.content}
                                    onChange={(e) => setComposeData({...composeData, content: e.target.value})}
                                    placeholder="Redacte su mensaje institucional de forma detallada..."
                                    className="w-full rounded-[4.5rem] border-none bg-slate-50 p-20 font-bold text-slate-800 text-3xl focus:bg-white transition-all outline-none shadow-inner min-h-[450px] resize-none"
                                />
                            </div>

                            <div className="pt-16 flex gap-10">
                                <Button variant="ghost" className="flex-1 h-32 rounded-[4rem] font-black text-slate-300 hover:bg-slate-50 text-3xl tracking-tight" onClick={() => setShowCompose(false)}>DESCARTAR</Button>
                                <Button onClick={handleSend} className="flex-[2] h-32 rounded-[4rem] bg-slate-900 font-black text-white shadow-[0_32px_96px_-16px_rgba(0,0,0,0.3)] hover:scale-[1.02] transition-all text-4xl italic group flex gap-10 items-center justify-center">
                                    ENVIAR AHORA <Send className="h-12 w-12 group-hover:translate-x-8 transition-transform duration-700 ease-out" />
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
                    background: #f1f5f9;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #e2e8f0;
                }
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .animate-spin-slow {
                    animation: spin-slow 12s linear infinite;
                }
            `}</style>
        </div>
    )
}

export default function CorporateEmails() {
    return (
        <Suspense fallback={
            <div className="h-full flex items-center justify-center p-20 bg-white">
                <div className="flex flex-col items-center gap-6">
                    <RefreshCw className="h-16 w-16 text-slate-200 animate-spin" />
                    <p className="font-black text-slate-300 uppercase tracking-widest text-sm">Iniciando Correo Corporativo...</p>
                </div>
            </div>
        }>
            <MailboxContent />
        </Suspense>
    )
}
