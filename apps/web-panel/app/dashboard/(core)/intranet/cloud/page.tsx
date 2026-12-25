"use client"
import { useState, useEffect } from "react"
import { Folder, File, Upload, Plus, ChevronRight, Download, Trash2, MoreVertical, Search, FileText, Image as ImageIcon, Video, FileArchive } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import api from "@/lib/api"
import { cn } from "@/lib/utils"

interface IntranetFile {
    id: string
    name: string
    url: string
    size: number
    mimeType: string
    createdAt: string
    owner: { fullName: string }
}

interface IntranetFolder {
    id: string
    name: string
    parentId: string | null
    createdAt: string
}

export default function CloudPage() {
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
    const [contents, setContents] = useState<{ folders: IntranetFolder[], files: IntranetFile[], currentFolder: any }>({ folders: [], files: [], currentFolder: null })
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [showNewFolder, setShowNewFolder] = useState(false)
    const [newFolderName, setNewFolderName] = useState("")

    const fetchContents = async (folderId: string | null) => {
        setLoading(true)
        try {
            const res = await api.get(`/intranet/cloud-drive/contents`, {
                params: { folderId }
            })
            setContents({
                folders: Array.isArray(res.data?.folders) ? res.data.folders : [],
                files: Array.isArray(res.data?.files) ? res.data.files : [],
                currentFolder: res.data?.currentFolder || null,
            })
        } catch (error) {
            console.error("Error fetching cloud contents:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchContents(currentFolderId)
    }, [currentFolderId])

    const handleCreateFolder = async () => {
        if (!newFolderName.trim()) return
        try {
            await api.post(`/intranet/cloud-drive/folders`, {
                name: newFolderName,
                parentId: currentFolderId
            })
            setNewFolderName("")
            setShowNewFolder(false)
            fetchContents(currentFolderId)
        } catch (error) {
            console.error("Error creating folder:", error)
        }
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setUploading(true)
        const formData = new FormData()
        formData.append("file", file)
        if (currentFolderId) formData.append("folderId", currentFolderId)

        try {
            await api.post(`/intranet/cloud-drive/upload`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            })
            fetchContents(currentFolderId)
        } catch (error) {
            console.error("Error uploading file:", error)
        } finally {
            setUploading(false)
        }
    }

    const handleDeleteFile = async (id: string) => {
        if (!confirm("¿Seguro que deseas eliminar este archivo?")) return
        try {
            await api.delete(`/intranet/cloud-drive/files/${id}`)
            fetchContents(currentFolderId)
        } catch (error) {
            console.error("Error deleting file:", error)
        }
    }

    const handleDeleteFolder = async (id: string) => {
        if (!confirm("¿Seguro que deseas eliminar esta carpeta? (Debe estar vacía)")) return
        try {
            await api.delete(`/intranet/cloud-drive/folders/${id}`)
            fetchContents(currentFolderId)
        } catch (error) {
            console.error("Error deleting folder:", error)
        }
    }

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const getFileIcon = (mime: string) => {
        const m = mime || ''
        if (m.startsWith('image/')) return ImageIcon
        if (m.startsWith('video/')) return Video
        if (m.includes('pdf')) return FileText
        if (m.includes('zip') || m.includes('rar')) return FileArchive
        return File
    }

    const breadcrumbs = []
    let temp = contents.currentFolder
    while (temp) {
        breadcrumbs.unshift({ id: temp.id, name: temp.name })
        temp = temp.parent
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Cloud Drive</h1>
                    <p className="text-slate-500">Almacenamiento privado de la empresa</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setShowNewFolder(true)} className="gap-2">
                        <Plus className="h-4 w-4" /> Nueva Carpeta
                    </Button>
                    <div className="relative">
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            onChange={handleFileUpload}
                            disabled={uploading}
                        />
                        <Button
                            asChild
                            variant="default"
                            className="gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
                        >
                            <label htmlFor="file-upload">
                                <Upload className="h-4 w-4" /> {uploading ? "Subiendo..." : "Subir Archivo"}
                            </label>
                        </Button>
                    </div>
                </div>
            </div>

            <Card className="p-4 border-slate-200 shadow-sm overflow-hidden">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-2 mb-6 overflow-x-auto py-1 text-sm font-medium text-slate-500">
                    <button
                        onClick={() => setCurrentFolderId(null)}
                        className={cn("hover:text-blue-600 transition-colors", !currentFolderId && "text-blue-600 font-bold")}
                    >
                        Mi Unidad
                    </button>
                    {breadcrumbs.map((crumb) => (
                        <div key={crumb.id} className="flex items-center gap-2">
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                            <button
                                onClick={() => setCurrentFolderId(crumb.id)}
                                className={cn("hover:text-blue-600 transition-colors", currentFolderId === crumb.id && "text-blue-600 font-bold")}
                            >
                                {crumb.name}
                            </button>
                        </div>
                    ))}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="h-10 w-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                        <p className="text-sm font-medium text-slate-400">Cargando archivos...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {/* Folders */}
                        {contents.folders.map((folder) => (
                            <div
                                key={folder.id}
                                className="group relative bg-slate-50 hover:bg-white p-4 rounded-xl border border-transparent hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/10 transition-all cursor-pointer"
                                onDoubleClick={() => setCurrentFolderId(folder.id)}
                            >
                                <div className="flex flex-col items-center gap-3">
                                    <div className="p-3 bg-blue-50 rounded-lg group-hover:scale-110 transition-transform">
                                        <Folder className="h-10 w-10 text-blue-500 fill-blue-500/10" />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-700 truncate w-full text-center">
                                        {folder.name}
                                    </span>
                                </div>
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleDeleteFolder(folder.id)} className="p-1 text-slate-400 hover:text-red-500">
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Files */}
                        {contents.files.map((file) => {
                            const Icon = getFileIcon(file.mimeType)
                            return (
                                <div
                                    key={file.id}
                                    className="group relative bg-white p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/10 transition-all"
                                >
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="p-3 bg-slate-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                                            <Icon className="h-10 w-10 text-slate-400 group-hover:text-blue-500" />
                                        </div>
                                        <div className="w-full text-center">
                                            <p className="text-sm font-semibold text-slate-700 truncate">{file.name}</p>
                                            <p className="text-[10px] text-slate-400 font-medium uppercase">{formatSize(file.size)}</p>
                                        </div>
                                    </div>
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                        <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}${file.url}`} target="_blank" download className="p-1 text-slate-400 hover:text-blue-500">
                                            <Download className="h-3.5 w-3.5" />
                                        </a>
                                        <button onClick={() => handleDeleteFile(file.id)} className="p-1 text-slate-400 hover:text-red-500">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            )
                        })}

                        {contents.folders.length === 0 && contents.files.length === 0 && (
                            <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400">
                                <File className="h-12 w-12 mb-3 opacity-20" />
                                <p className="text-lg font-medium">Esta carpeta está vacía</p>
                                <p className="text-sm">Sube algo o crea una subcarpeta</p>
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {/* New Folder Modal */}
            {showNewFolder && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                        <h2 className="text-xl font-bold mb-4">Nueva Carpeta</h2>
                        <Input
                            placeholder="Nombre de la carpeta"
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            className="mb-4"
                            autoFocus
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" onClick={() => setShowNewFolder(false)}>Cancelar</Button>
                            <Button onClick={handleCreateFolder}>Crear Carpeta</Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    )
}
