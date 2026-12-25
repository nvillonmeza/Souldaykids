'use client'

import { useEffect, useState, useRef } from 'react'
import api from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import {
    Baby, Search, ChevronRight, GraduationCap, LayoutGrid, List,
    FileSpreadsheet, Download, ChevronDown, Check, Users
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AcademicStudentsPage() {
    const [students, setStudents] = useState<any[]>([])
    const [search, setSearch] = useState('')
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
    const [loading, setLoading] = useState(true)
    const [showExportMenu, setShowExportMenu] = useState(false)
    const exportMenuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await api.get('/students')
                setStudents(res.data)
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchStudents()
    }, [])

    // Cerrar menú al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
                setShowExportMenu(false)
            }
        }
        if (showExportMenu) {
            document.addEventListener('mousedown', handleClickOutside)
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showExportMenu])

    const calculateAge = (dateOfBirth?: string) => {
        if (!dateOfBirth) return null
        const birth = new Date(dateOfBirth)
        if (isNaN(birth.getTime())) return null
        const now = new Date()
        let years = now.getFullYear() - birth.getFullYear()
        let months = now.getMonth() - birth.getMonth()
        if (months < 0) {
            years--
            months += 12
        }
        if (years === 0) return `${months} m`
        if (months === 0) return `${years} ${years === 1 ? 'año' : 'años'}`
        return `${years}a, ${months}m`
    }

    const filtered = students.filter(s =>
        `${s.firstName} ${s.lastName} ${s.identification || ''}`.toLowerCase().includes(search.toLowerCase())
    )

    // Agrupar por curso
    const groups = filtered.reduce((acc: any, student: any) => {
        const courseName = student.enrollments?.[0]?.course?.name || 'Por Asignar'
        if (!acc[courseName]) acc[courseName] = []
        acc[courseName].push(student)
        return acc
    }, {})

    // Extraer datos de los representantes
    const getGuardiansInfo = (student: any) => {
        const list = student.studentGuardians || []
        const padre = list.find((g: any) => g.relationship?.toUpperCase() === 'PADRE')?.guardian
        const madre = list.find((g: any) => g.relationship?.toUpperCase() === 'MADRE')?.guardian
        const tutor = list[0]?.guardian

        return {
            padreNombre: padre?.user?.fullName || '',
            padreCedula: padre?.identificationNumber || '',
            padreTelefono: padre?.phoneNumber || '',
            padreEmail: padre?.user?.email || '',

            madreNombre: madre?.user?.fullName || '',
            madreCedula: madre?.identificationNumber || '',
            madreTelefono: madre?.phoneNumber || '',
            madreEmail: madre?.user?.email || '',

            tutorNombre: tutor?.user?.fullName || '',
            tutorTelefono: tutor?.phoneNumber || '',
        }
    }

    // ─── Exportar a Excel (.xls estructurado con estilos y sin perder ceros a la izquierda) ───
    const exportToExcel = (dataToExport: any[], customName?: string) => {
        const headers = [
            'N°',
            'Cédula / Identificación',
            'Nombres',
            'Apellidos',
            'Nombre Completo',
            'Fecha Nacimiento',
            'Edad',
            'Género',
            'Sala / Curso',
            'Estado Matrícula',
            'Dirección Domicilio',
            'Papá / Tutor 1',
            'Cédula Papá',
            'Teléfono Papá',
            'Email Papá',
            'Mamá / Tutor 2',
            'Cédula Mamá',
            'Teléfono Mamá',
            'Email Mamá',
            'Fecha Registro',
        ]

        const rows = dataToExport.map((stu, idx) => {
            const {
                padreNombre, padreCedula, padreTelefono, padreEmail,
                madreNombre, madreCedula, madreTelefono, madreEmail,
            } = getGuardiansInfo(stu)

            const courseName = stu.enrollments?.[0]?.course?.name || 'Por Asignar'
            const age = calculateAge(stu.dateOfBirth) || ''
            const gender = stu.gender === 'FEMALE' ? 'Femenino' : stu.gender === 'MALE' ? 'Masculino' : stu.gender || ''
            const birthDate = stu.dateOfBirth ? new Date(stu.dateOfBirth).toLocaleDateString('es-EC') : ''
            const status = stu.enrollments?.length ? 'Matriculado' : 'Por Asignar'
            const createdAt = stu.createdAt ? new Date(stu.createdAt).toLocaleDateString('es-EC') : ''

            return `<tr>
                <td style="text-align:center;mso-number-format:'0';">${idx + 1}</td>
                <td style="mso-number-format:'\\@';">${stu.identification || ''}</td>
                <td>${stu.firstName || ''}</td>
                <td>${stu.lastName || ''}</td>
                <td><strong>${stu.firstName || ''} ${stu.lastName || ''}</strong></td>
                <td style="text-align:center;">${birthDate}</td>
                <td style="text-align:center;">${age}</td>
                <td style="text-align:center;">${gender}</td>
                <td style="background-color:#f0f9ff;font-weight:bold;color:#0284c7;">${courseName}</td>
                <td style="text-align:center;">${status}</td>
                <td>${stu.address || ''}</td>
                <td>${padreNombre}</td>
                <td style="mso-number-format:'\\@';">${padreCedula}</td>
                <td style="mso-number-format:'\\@';">${padreTelefono}</td>
                <td>${padreEmail}</td>
                <td>${madreNombre}</td>
                <td style="mso-number-format:'\\@';">${madreCedula}</td>
                <td style="mso-number-format:'\\@';">${madreTelefono}</td>
                <td>${madreEmail}</td>
                <td style="text-align:center;">${createdAt}</td>
            </tr>`
        }).join('')

        const dateStr = new Date().toISOString().slice(0, 10)
        const filename = customName || `alumnos_soulday_kids_${dateStr}.xls`

        const template = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
            <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
            <!--[if gte mso 9]>
            <xml>
                <x:ExcelWorkbook>
                    <x:ExcelWorksheets>
                        <x:ExcelWorksheet>
                            <x:Name>Párvulos SoulDay</x:Name>
                            <x:WorksheetOptions>
                                <x:DisplayGridlines/>
                            </x:WorksheetOptions>
                        </x:ExcelWorksheet>
                    </x:ExcelWorksheets>
                </x:ExcelWorkbook>
            </xml>
            <![endif]-->
            <style>
                table { border-collapse: collapse; width: 100%; font-family: Calibri, Arial, sans-serif; font-size: 11px; }
                th { background-color: #0284c7; color: #ffffff; font-weight: bold; padding: 10px 8px; border: 1px solid #cbd5e1; text-align: left; }
                td { padding: 6px 8px; border: 1px solid #e2e8f0; }
                .title { font-size: 16px; font-weight: bold; color: #0f172a; margin-bottom: 4px; font-family: Calibri, Arial, sans-serif; }
                .subtitle { font-size: 12px; color: #64748b; margin-bottom: 12px; font-family: Calibri, Arial, sans-serif; }
            </style>
        </head>
        <body>
            <div class="title">SOULDAY KIDS - DIRECTORIO GENERAL DE PÁRVULOS</div>
            <div class="subtitle">Fecha de Descarga: ${new Date().toLocaleDateString('es-EC', { dateStyle: 'long' })} | Total de Alumnos: ${dataToExport.length}</div>
            <table>
                <thead>
                    <tr>
                        ${headers.map(h => `<th>${h}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
            </table>
        </body>
        </html>`

        const blob = new Blob(['\uFEFF' + template], { type: 'application/vnd.ms-excel;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    // ─── Exportar a CSV (UTF-8 con BOM para máxima compatibilidad) ───
    const exportToCSV = (dataToExport: any[], delimiter = ',', customName?: string) => {
        const headers = [
            'N°',
            'Cédula / Identificación',
            'Nombres',
            'Apellidos',
            'Nombre Completo',
            'Fecha Nacimiento',
            'Edad',
            'Género',
            'Sala / Curso',
            'Estado Matrícula',
            'Dirección Domicilio',
            'Papá / Tutor 1',
            'Cédula Papá',
            'Teléfono Papá',
            'Email Papá',
            'Mamá / Tutor 2',
            'Cédula Mamá',
            'Teléfono Mamá',
            'Email Mamá',
            'Fecha Registro',
        ]

        const escapeVal = (val: any) => {
            if (val === null || val === undefined) return '""'
            const s = String(val).replace(/"/g, '""')
            return `"${s}"`
        }

        const rows = dataToExport.map((stu, idx) => {
            const {
                padreNombre, padreCedula, padreTelefono, padreEmail,
                madreNombre, madreCedula, madreTelefono, madreEmail,
            } = getGuardiansInfo(stu)

            const courseName = stu.enrollments?.[0]?.course?.name || 'Por Asignar'
            const age = calculateAge(stu.dateOfBirth) || ''
            const gender = stu.gender === 'FEMALE' ? 'Femenino' : stu.gender === 'MALE' ? 'Masculino' : stu.gender || ''
            const birthDate = stu.dateOfBirth ? new Date(stu.dateOfBirth).toLocaleDateString('es-EC') : ''
            const status = stu.enrollments?.length ? 'Matriculado' : 'Por Asignar'
            const createdAt = stu.createdAt ? new Date(stu.createdAt).toLocaleDateString('es-EC') : ''

            return [
                idx + 1,
                stu.identification || '',
                stu.firstName || '',
                stu.lastName || '',
                `${stu.firstName || ''} ${stu.lastName || ''}`.trim(),
                birthDate,
                age,
                gender,
                courseName,
                status,
                stu.address || '',
                padreNombre,
                padreCedula,
                padreTelefono,
                padreEmail,
                madreNombre,
                madreCedula,
                madreTelefono,
                madreEmail,
                createdAt,
            ].map(escapeVal).join(delimiter)
        })

        const dateStr = new Date().toISOString().slice(0, 10)
        const filename = customName || `alumnos_soulday_kids_${dateStr}.csv`

        // \uFEFF fuerza a Excel y procesadores a reconocer UTF-8 sin dañar tildes ni eñes
        const csvContent = '\uFEFF' + [headers.map(escapeVal).join(delimiter), ...rows].join('\r\n')
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
            {/* Header Responsivo */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Directorio de Párvulos</h1>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-sky-50 text-sky-600 border border-sky-200">
                            {students.length} Niños
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">Control pedagógico y fichas de párvulos por salas.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Buscador */}
                    <div className="relative flex-1 sm:w-64 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Buscar niño o cédula..."
                            className="pl-9 pr-3 rounded-xl h-10 text-xs border-slate-200 bg-white shadow-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Botón de Descarga Excel / CSV con Menú Desplegable */}
                    <div className="relative" ref={exportMenuRef}>
                        <Button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            className="h-10 px-3 sm:px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-2 transition-all hover:shadow"
                            title="Descargar listado de alumnos en Excel o CSV"
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            <span>Descargar Excel / CSV</span>
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${showExportMenu ? 'rotate-180' : ''}`} />
                        </Button>

                        {showExportMenu && (
                            <div className="absolute right-0 top-12 z-50 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 text-xs animate-in fade-in zoom-in-95 duration-150">
                                <div className="px-3 py-2 border-b border-slate-100">
                                    <div className="flex items-center justify-between">
                                        <p className="font-black text-slate-800 text-xs">Descargar Listado</p>
                                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                            {search ? `${filtered.length} filtrados` : `${students.length} alumnos`}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-0.5">
                                        {search ? 'Se descargará la vista actual según tu búsqueda.' : 'Directorio institucional completo.'}
                                    </p>
                                </div>

                                <div className="py-1.5 space-y-1">
                                    {/* Opción 1: Excel con formato */}
                                    <button
                                        onClick={() => {
                                            exportToExcel(search ? filtered : students)
                                            setShowExportMenu(false)
                                        }}
                                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 flex items-center gap-2.5 transition-colors group"
                                    >
                                        <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                            <FileSpreadsheet className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 group-hover:text-emerald-900 leading-tight">
                                                Libro de Excel (.xls)
                                            </p>
                                            <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                                                Recomendado: Tabla con colores y cédulas protegidas
                                            </p>
                                        </div>
                                    </button>

                                    {/* Opción 2: CSV Universal */}
                                    <button
                                        onClick={() => {
                                            exportToCSV(search ? filtered : students, ',')
                                            setShowExportMenu(false)
                                        }}
                                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 text-slate-700 hover:text-sky-800 flex items-center gap-2.5 transition-colors group"
                                    >
                                        <div className="h-8 w-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                            <Download className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 group-hover:text-sky-900 leading-tight">
                                                Archivo CSV Estándar (,)
                                            </p>
                                            <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                                                Universal para Google Sheets y base de datos
                                            </p>
                                        </div>
                                    </button>

                                    {/* Opción 3: CSV Punto y Coma para Excel ES */}
                                    <button
                                        onClick={() => {
                                            const dateStr = new Date().toISOString().slice(0, 10)
                                            exportToCSV(search ? filtered : students, ';', `alumnos_soulday_excel_${dateStr}.csv`)
                                            setShowExportMenu(false)
                                        }}
                                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 flex items-center gap-2.5 transition-colors group"
                                    >
                                        <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                            <Download className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 group-hover:text-indigo-900 leading-tight">
                                                CSV Excel Regional (;)
                                            </p>
                                            <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                                                Separado por punto y coma (Excel en español)
                                            </p>
                                        </div>
                                    </button>

                                    {/* Opción adicional si hay búsqueda activa: Descargar TODOS de todas formas */}
                                    {search && (
                                        <div className="pt-1 mt-1 border-t border-slate-100">
                                            <button
                                                onClick={() => {
                                                    exportToExcel(students, `todos_los_alumnos_soulday_${new Date().toISOString().slice(0, 10)}.xls`)
                                                    setShowExportMenu(false)
                                                }}
                                                className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-slate-50 text-slate-600 hover:text-slate-900 flex items-center justify-between text-[11px] font-semibold"
                                            >
                                                <span>Descargar todos los {students.length} alumnos (ignorar filtro)</span>
                                                <Users className="h-3.5 w-3.5 text-slate-400" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Conmutador de Vistas Grid / List */}
                    <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className={`h-8 w-8 p-0 rounded-lg ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Vista en Cuadrícula"
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setViewMode('list')}
                            className={`h-8 w-8 p-0 rounded-lg ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            title="Vista en Lista"
                        >
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : Object.keys(groups).length === 0 ? (
                <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <Baby className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-bold">No se encontraron párvulos</p>
                    <p className="text-xs text-slate-400 mt-1">Verifica el término de búsqueda ingresado.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {Object.entries(groups).map(([course, courseStudents]: [string, any]) => (
                        <div key={course} className="space-y-3">
                            {/* Course Header */}
                            <div className="flex items-center justify-between px-1">
                                <div className="flex items-center gap-2">
                                    <div className="h-7 w-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center">
                                        <GraduationCap className="h-4 w-4" />
                                    </div>
                                    <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">{course}</h2>
                                    <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px] font-black">
                                        {courseStudents.length} {courseStudents.length === 1 ? 'párvulo' : 'párvulos'}
                                    </span>
                                </div>
                            </div>
                            
                            {/* Grid View */}
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                    {courseStudents.map((stu: any) => {
                                        const age = calculateAge(stu.dateOfBirth)
                                        const initials = `${stu.firstName?.[0] || ''}${stu.lastName?.[0] || ''}`.toUpperCase()
                                        return (
                                            <Link key={stu.id} href={`/dashboard/enrollment/students/${stu.id}`} className="group">
                                                <Card className="border border-slate-100 hover:border-sky-300 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl bg-white p-3.5 group-hover:-translate-y-0.5">
                                                    <CardContent className="p-0 flex items-center gap-3">
                                                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white font-black text-xs shadow-sm flex-shrink-0">
                                                            {initials || <Baby className="h-5 w-5" />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-black text-slate-800 text-sm truncate group-hover:text-sky-600 transition-colors">
                                                                {stu.firstName} {stu.lastName}
                                                            </p>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                                    {stu.identification || 'S/C'}
                                                                </span>
                                                                {age && (
                                                                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                                                                        {age}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="text-slate-300 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all h-4 w-4 flex-shrink-0" />
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        )
                                    })}
                                </div>
                            ) : (
                                /* List / Table View */
                                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                                            <tr>
                                                <th className="py-2.5 px-4">Párvulo</th>
                                                <th className="py-2.5 px-4 hidden sm:table-cell">Identificación</th>
                                                <th className="py-2.5 px-4">Edad</th>
                                                <th className="py-2.5 px-4 text-right">Acción</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 font-medium">
                                            {courseStudents.map((stu: any) => {
                                                const age = calculateAge(stu.dateOfBirth)
                                                return (
                                                    <tr key={stu.id} className="hover:bg-slate-50/60 transition-colors">
                                                        <td className="py-2.5 px-4">
                                                            <p className="font-bold text-slate-800">
                                                                {stu.firstName} {stu.lastName}
                                                            </p>
                                                            <span className="text-[10px] text-slate-400 sm:hidden">
                                                                {stu.identification}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 px-4 text-slate-500 hidden sm:table-cell font-mono">
                                                            {stu.identification || '---'}
                                                        </td>
                                                        <td className="py-2.5 px-4">
                                                            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                                {age || 'N/D'}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 px-4 text-right">
                                                            <Link
                                                                href={`/dashboard/enrollment/students/${stu.id}`}
                                                                className="inline-flex items-center gap-1 font-bold text-sky-600 hover:text-sky-700 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg text-[11px] transition-colors"
                                                            >
                                                                Ficha <ChevronRight className="h-3 w-3" />
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
