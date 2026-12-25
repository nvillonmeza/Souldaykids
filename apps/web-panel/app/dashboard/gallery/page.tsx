'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default function GalleryPage() {
    const [images, setImages] = useState([
        { id: 1, title: 'Actividades al aire libre', date: '12 Mar 2024', url: 'https://images.unsplash.com/photo-1587654060850-20150917954b?auto=format&fit=crop&q=80&w=800' },
        { id: 2, title: 'Taller de pintura', date: '10 Mar 2024', url: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&q=80&w=800' },
        { id: 3, title: 'Hora de la siesta', date: '08 Mar 2024', url: 'https://images.unsplash.com/photo-1536640712247-c0540e557db4?auto=format&fit=crop&q=80&w=800' },
    ])

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Galería de Momentos</h1>
                    <p className="text-slate-500 mt-1">Fotos y actividades compartidas con los padres.</p>
                </div>
                <Button className="rounded-2xl bg-primary font-bold shadow-xl shadow-primary/20 h-14 px-8">
                    <Plus className="mr-2 h-5 w-5" /> Nueva Álbum
                </Button>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {images.map((img) => (
                    <Card key={img.id} className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white group hover:scale-[1.02] transition-all duration-500">
                        <div className="relative h-64 overflow-hidden">
                            <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                                <Button variant="destructive" size="icon" className="rounded-xl ml-auto">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <CardHeader className="p-8">
                            <div className="text-xs font-black text-primary uppercase tracking-widest mb-2">{img.date}</div>
                            <CardTitle className="text-2xl font-black text-slate-800 tracking-tight leading-none">{img.title}</CardTitle>
                        </CardHeader>
                    </Card>
                ))}

                <div className="border-4 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-slate-300 hover:border-primary/20 hover:text-primary transition-all cursor-pointer">
                    <div className="h-20 w-20 rounded-3xl bg-slate-50 flex items-center justify-center mb-4">
                        <Plus className="h-10 w-10" />
                    </div>
                    <p className="font-bold text-lg">Subir más fotos</p>
                </div>
            </div>
        </div>
    )
}
