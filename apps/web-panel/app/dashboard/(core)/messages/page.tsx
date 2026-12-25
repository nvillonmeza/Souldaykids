"use client"

import { useEffect, useState, useRef } from "react"
import api from "@/lib/api"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Send, Search, User } from "lucide-react"

export default function MessagingPage() {
    const [conversations, setConversations] = useState<any[]>([])
    const [selectedChat, setSelectedChat] = useState<any>(null)
    const [messages, setMessages] = useState<any[]>([])
    const [text, setText] = useState("")
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        fetchConversations()
    }, [])

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat.id)
            const interval = setInterval(() => fetchMessages(selectedChat.id), 5000)
            return () => clearInterval(interval)
        }
    }, [selectedChat])

    const fetchConversations = async () => {
        try {
            const res = await api.get("/messaging/conversations")
            setConversations(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    const fetchMessages = async (chatId: string) => {
        try {
            const res = await api.get(`/messaging/conversations/${chatId}/messages`)
            setMessages(res.data)
            setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
        } catch (error) {
            console.error(error)
        }
    }

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!text.trim()) return

        try {
            await api.post("/messaging/messages", {
                conversationId: selectedChat.id,
                content: text
            })
            setText("")
            fetchMessages(selectedChat.id)
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className="flex h-[calc(100vh-100px)] border rounded-lg overflow-hidden bg-background">
            {/* Sidebar List */}
            <div className="w-80 border-r bg-muted/20 flex flex-col">
                <div className="p-4 border-b">
                    <h2 className="font-bold text-lg mb-2">Mensajes</h2>
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Buscar..." className="pl-8" />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.map(chat => {
                        const other = chat.participants.find((p: any) => p.userId !== "ME") // Logic needs user ID from context, simplified here
                        // Actually easier: just take the first participant that isn't me, or just display the student name if available
                        const name = chat.student ? `${chat.student.firstName} ${chat.student.lastName}` : "Chat"

                        return (
                            <div
                                key={chat.id}
                                onClick={() => setSelectedChat(chat)}
                                className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${selectedChat?.id === chat.id ? "bg-muted" : ""}`}
                            >
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarFallback><User /></AvatarFallback>
                                    </Avatar>
                                    <div className="overflow-hidden">
                                        <p className="font-medium truncate">{name}</p>
                                        <p className="text-xs text-muted-foreground truncate">{chat.messages[0]?.content || "Sin mensajes"}</p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
                {selectedChat ? (
                    <>
                        <div className="p-4 border-b flex items-center gap-3 shadow-sm z-10">
                            <Avatar>
                                <AvatarFallback className="bg-blue-100 text-blue-700">
                                    {selectedChat.student?.firstName[0]}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h3 className="font-bold">{selectedChat.student?.firstName} {selectedChat.student?.lastName}</h3>
                                <p className="text-xs text-muted-foreground">Familia</p>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                            {messages.map((msg, i) => {
                                // Simple check: usually senderId would be compared to auth user
                                // We'll just style based on alignment for now assuming typical ID check
                                const isMe = msg.sender?.fullName === "Admin" // Placeholder check
                                return (
                                    <div key={msg.id} className={`flex ${false ? "justify-end" : "justify-start"}`}> {/* Logic needs User Context */}
                                        <div className="max-w-[70%] bg-white border p-3 rounded-lg shadow-sm">
                                            <p className="text-sm font-bold text-blue-600 mb-1">{msg.sender.fullName}</p>
                                            <p className="text-sm">{msg.content}</p>
                                            <p className="text-[10px] text-right text-muted-foreground mt-1">
                                                {new Date(msg.createdAt).toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </div>
                                )
                            })}
                            <div ref={scrollRef} />
                        </div>

                        <div className="p-4 border-t bg-white">
                            <form onSubmit={handleSend} className="flex gap-2">
                                <Input
                                    value={text}
                                    onChange={e => setText(e.target.value)}
                                    placeholder="Escribe un mensaje..."
                                    className="flex-1"
                                />
                                <Button type="submit" size="icon">
                                    <Send className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                        <User className="h-16 w-16 mb-4 opacity-20" />
                        <p>Selecciona una conversación para comenzar</p>
                    </div>
                )}
            </div>
        </div>
    )
}
