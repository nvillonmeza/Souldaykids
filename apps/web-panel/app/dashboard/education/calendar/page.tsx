'use client'

import { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar as CalendarIcon, Clock, MapPin, Plus, Star, ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addDays } from 'date-fns'
import { es } from 'date-fns/locale'
import api from '@/lib/api'

export default function InstitutionalCalendarPage() {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    
    const [events, setEvents] = useState<any[]>([])
    const [formData, setFormData] = useState({
        title: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        type: 'Actividad',
        description: ''
    })

    const fetchEvents = async () => {
        try {
            setIsLoading(true)
            const res = await api.get('/academic/calendar')
            const processedEvents = res.data.map((ev: any) => ({
                ...ev,
                date: new Date(ev.date),
                color: getEventColors(ev.type).bg,
                dotColor: getEventColors(ev.type).dot
            }))
            setEvents(processedEvents)
        } catch (error) {
            console.error('Error fetching events:', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchEvents()
    }, [])

    const getEventColors = (type: string) => {
        switch (type.toUpperCase()) {
            case 'FERIADO':
                return { bg: 'bg-red-50 text-red-600', dot: 'bg-red-500' }
            case 'ACTIVIDAD':
                return { bg: 'bg-pink-50 text-pink-600', dot: 'bg-pink-500' }
            case 'CELEBRACION':
                return { bg: 'bg-primary/10 text-primary', dot: 'bg-primary' }
            default:
                return { bg: 'bg-slate-50 text-slate-600', dot: 'bg-slate-400' }
        }
    }

    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const calendarDays = useMemo(() => {
        return eachDayOfInterval({
            start: startDate,
            end: endDate,
        })
    }, [startDate, endDate])

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))

    const getEventsForDay = (day: Date) => {
        return events.filter(event => isSameDay(event.date, day))
    }

    const handleSubmit = async () => {
        if (!formData.title) return
        try {
            setIsSubmitting(true)
            await api.post('/academic/calendar', formData)
            await fetchEvents()
            setIsModalOpen(false)
            setFormData({
                title: '',
                date: format(new Date(), 'yyyy-MM-dd'),
                type: 'Actividad',
                description: ''
            })
        } catch (error) {
            console.error('Error creating event:', error)
            alert('Error al guardar el evento')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700 relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Calendario Institucional</h1>
                    <p className="text-slate-500 font-medium">Planificación de eventos, feriados y actividades escolares.</p>
                </div>
                <Button 
                    onClick={() => setIsModalOpen(true)}
                    className="h-14 rounded-2xl bg-slate-900 px-8 font-bold shadow-xl hover:scale-105 transition-all"
                >
                    <Plus className="mr-2 h-5 w-5" /> AGENDAR EVENTO
                </Button>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Agenda View */}
                <div className="lg:col-span-1 space-y-6">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-4">Próximos Eventos</h3>
                    <div className="space-y-4">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
                            </div>
                        ) : events.length === 0 ? (
                            <p className="text-slate-400 text-center py-8 font-medium italic">No hay eventos programados.</p>
                        ) : (
                            events
                                .filter(ev => ev.date >= monthStart)
                                .sort((a, b) => a.date.getTime() - b.date.getTime())
                                .map((ev, i) => (
                                <Card key={i} className="border-none shadow-sm rounded-3xl overflow-hidden bg-white hover:shadow-md transition-all">
                                    <CardContent className="p-0 flex">
                                        <div className="w-20 bg-slate-50 flex flex-col items-center justify-center border-r border-slate-100 p-4">
                                            <p className="text-[10px] font-black text-slate-400 leading-none mb-1 uppercase">
                                                {format(ev.date, 'MMM', { locale: es })}
                                            </p>
                                            <p className="text-2xl font-black text-slate-800 leading-none">
                                                {format(ev.date, 'dd')}
                                            </p>
                                        </div>
                                        <div className="p-4 flex-1">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${ev.color}`}>
                                                {ev.type}
                                            </span>
                                            <h4 className="font-bold text-slate-800 mt-1">{ev.title}</h4>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                {/* Calendar Grid */}
                <Card className="lg:col-span-2 border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
                    <CardHeader className="bg-slate-50/50 p-8 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-2xl font-black tracking-tight capitalize">
                                {format(currentDate, 'MMMM yyyy', { locale: es })}
                            </CardTitle>
                            <div className="flex gap-2">
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    onClick={prevMonth}
                                    className="rounded-xl h-10 w-10 border-slate-200 hover:bg-white hover:border-slate-400"
                                >
                                   <ChevronLeft className="h-5 w-5" />
                                </Button>
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    onClick={nextMonth}
                                    className="rounded-xl h-10 w-10 border-slate-200 hover:bg-white hover:border-slate-400"
                                >
                                   <ChevronRight className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="grid grid-cols-7 gap-2">
                            {['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'].map(d => (
                                <div key={d} className="text-center text-[10px] font-black text-slate-300 py-2">{d}</div>
                            ))}
                            {calendarDays.map((day, i) => {
                                const dayEvents = getEventsForDay(day)
                                const isCurrentMonth = isSameMonth(day, monthStart)
                                const isToday = isSameDay(day, new Date())
                                
                                return (
                                    <div 
                                        key={i} 
                                        className={`h-24 rounded-2xl border ${
                                            !isCurrentMonth ? 'bg-slate-50/30 border-transparent opacity-30' : 
                                            isToday ? 'border-primary bg-primary/5' : 'border-slate-50'
                                        } p-3 relative group hover:border-primary transition-colors cursor-pointer`}
                                    >
                                        <span className={`text-sm font-bold ${
                                            isToday ? 'text-primary' : 
                                            !isCurrentMonth ? 'text-slate-300' : 'text-slate-400'
                                        }`}>
                                            {format(day, 'd')}
                                        </span>
                                        
                                        <div className="mt-1 space-y-1">
                                            {dayEvents.map((ev, idx) => (
                                                <div key={idx} className={`h-2 rounded-full ${ev.dotColor} w-full`} title={ev.title} />
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Modal Implementation */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <Card className="w-full max-w-md border-none shadow-2xl rounded-[2rem] overflow-hidden">
                        <CardHeader className="bg-slate-50 p-6 border-b border-slate-100 flex flex-row items-center justify-between">
                            <CardTitle className="text-xl font-black">Agendar Evento</CardTitle>
                            <Button variant="ghost" size="icon" onClick={() => setIsModalOpen(false)} className="rounded-full">
                                <X className="h-5 w-5" />
                            </Button>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Título del Evento</label>
                                <input 
                                    type="text" 
                                    placeholder="Ej: Entrega de Notas" 
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold" 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Fecha</label>
                                    <input 
                                        type="date" 
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white outline-none font-bold" 
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Tipo</label>
                                    <select 
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white outline-none font-bold appearance-none"
                                    >
                                        <option value="Feriado">Feriado</option>
                                        <option value="Actividad">Actividad</option>
                                        <option value="Celebración">Celebración</option>
                                    </select>
                                </div>
                            </div>
                            <Button 
                                onClick={handleSubmit}
                                disabled={isSubmitting || !formData.title}
                                className="w-full h-14 rounded-2xl bg-primary text-white font-black shadow-lg shadow-primary/20 mt-4 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                            >
                                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'GUARDAR EVENTO'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
