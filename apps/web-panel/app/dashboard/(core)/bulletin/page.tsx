"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Bell, FileText, Send, Trash2, Calendar, Upload, X } from "lucide-react"
import api from "@/lib/api"

export default function BulletinPage() {
    const [announcements, setAnnouncements] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [newAnnouncement, setNewAnnouncement] = useState({
        title: "",
        content: "",
        imageUrl: ""
    })

    const fetchAnnouncements = async () => {
        try {
            const res = await api.get("/announcements")
            setAnnouncements(res.data)
        } catch (error) {
            console.error("Error fetching announcements:", error)
        }
    }

    useEffect(() => {
        fetchAnnouncements()
    }, [])

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        
        // Show preview
        const reader = new FileReader()
        reader.onloadend = () => {
            setImagePreview(reader.result as string)
        }
        reader.readAsDataURL(file)

        setUploading(true)
        const formData = new FormData()
        formData.append("file", file)

        try {
            const res = await api.post("/daily-logs/upload", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            })
            setNewAnnouncement(prev => ({ ...prev, imageUrl: res.data.url }))
        } catch (error) {
            console.error("Error uploading image:", error)
            alert("Error al subir la imagen")
            setImagePreview(null)
        } finally {
            setUploading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.post("/announcements", newAnnouncement)
            setNewAnnouncement({ title: "", content: "", imageUrl: "" })
            setImagePreview(null)
            fetchAnnouncements()
            alert("Aviso publicado exitosamente")
        } catch (error) {
            console.error("Error creating announcement:", error)
            alert("Error al publicar el aviso")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("¿Estás seguro de eliminar este aviso?")) return
        try {
            await api.delete(`/announcements/${id}`)
            fetchAnnouncements()
        } catch (error) {
            console.error("Error deleting announcement:", error)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Cartelera y Avisos</h2>
                    <p className="text-muted-foreground">Gestiona la comunicación institucional</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Formulario de Creación */}
                <Card className="md:col-span-1">
                    <CardHeader>
                        <CardTitle>Nuevo Aviso</CardTitle>
                        <CardDescription>Publica un comunicado para toda la comunidad</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Título</Label>
                                <Input
                                    id="title"
                                    placeholder="Ej: Reunión General"
                                    value={newAnnouncement.title}
                                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="content">Contenido</Label>
                                <Textarea
                                    id="content"
                                    placeholder="Detalles del aviso..."
                                    className="min-h-[120px]"
                                    value={newAnnouncement.content}
                                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                                    required
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="image">Imagen del Aviso (Opcional)</Label>
                                <div className="flex flex-col gap-2">
                                    {imagePreview ? (
                                        <div className="relative w-full h-40 rounded-lg overflow-hidden border">
                                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <Button 
                                                type="button" 
                                                variant="destructive" 
                                                size="icon" 
                                                className="absolute top-2 right-2 h-8 w-8"
                                                onClick={() => {
                                                    setImagePreview(null)
                                                    setNewAnnouncement(prev => ({ ...prev, imageUrl: "" }))
                                                }}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center w-full">
                                            <label 
                                                htmlFor="dropzone-file" 
                                                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                                            >
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="w-8 h-8 mb-3 text-gray-400" />
                                                    <p className="mb-2 text-sm text-gray-500">
                                                        <span className="font-semibold">Sube una imagen</span>
                                                    </p>
                                                    <p className="text-xs text-gray-400">PNG, JPG o JPEG (MAX. 5MB)</p>
                                                </div>
                                                <input 
                                                    id="dropzone-file" 
                                                    type="file" 
                                                    accept="image/*" 
                                                    className="hidden" 
                                                    onChange={handleImageUpload}
                                                    disabled={uploading}
                                                />
                                            </label>
                                        </div>
                                    )}
                                    {uploading && <p className="text-xs text-muted-foreground animate-pulse">Subiendo imagen...</p>}
                                </div>
                            </div>

                            <Button type="submit" className="w-full" disabled={loading || uploading}>
                                <Send className="mr-2 h-4 w-4" />
                                {loading ? "Publicando..." : "Publicar Aviso"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Lista de Avisos */}
                <div className="md:col-span-2 space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Bell className="h-5 w-5 text-blue-600" />
                                Comunicados Activos
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {announcements.length === 0 ? (
                                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                                    <p className="text-muted-foreground">No hay avisos publicados todavía.</p>
                                </div>
                            ) : (
                                announcements.map((ann) => {
                                    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
                                    const normalizedBase = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
                                    const finalImgUrl = ann.imageUrl 
                                        ? (ann.imageUrl.startsWith("http") ? ann.imageUrl : `${normalizedBase}${ann.imageUrl}`) 
                                        : null;

                                    return (
                                        <div key={ann.id} className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                {finalImgUrl && (
                                                    <img 
                                                        src={finalImgUrl} 
                                                        alt={ann.title} 
                                                        className="w-24 h-24 object-cover rounded-lg border flex-shrink-0"
                                                    />
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div className="space-y-1">
                                                            <h4 className="font-bold text-lg">{ann.title}</h4>
                                                            <div className="flex items-center text-xs text-muted-foreground gap-2">
                                                                <Calendar className="h-3 w-3" />
                                                                {new Date(ann.createdAt).toLocaleDateString()}
                                                            </div>
                                                        </div>
                                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(ann.id)}>
                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                        </Button>
                                                    </div>
                                                    <p className="mt-3 text-sm text-slate-600 whitespace-pre-wrap">{ann.content}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
