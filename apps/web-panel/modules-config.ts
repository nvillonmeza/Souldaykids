import { GraduationCap, Users, Folder, Mail, Settings, LayoutGrid, Heart, Shield } from 'lucide-react'

export interface ModuleApp {
    id: string
    title: string
    description: string
    icon: any
    color: string
    href: string
    category: 'BUSINESS' | 'ADMIN' | 'COMM' | 'CORE'
}

export const MODULES_APPS: ModuleApp[] = [
    {
        id: 'education',
        title: 'Cuidado y Educación',
        description: 'Gestión de párvulos, salas y bitácoras pedagógicas.',
        icon: GraduationCap,
        color: '#0ea5e9',
        href: '/dashboard/education/students',
        category: 'CORE'
    },
    {
        id: 'medical',
        title: 'Bienestar Infantil',
        description: 'Ficha médica, alergias y nutrición.',
        icon: Heart,
        color: '#ec4899',
        href: '/dashboard/medical',
        category: 'CORE'
    },
    {
        id: 'hr',
        title: 'Gestión de Tías',
        description: 'Directorio institucional, expedientes y asistencias.',
        icon: Users,
        color: '#6366f1',
        href: '/dashboard/hr',
        category: 'CORE'
    },
    {
        id: 'admin',
        title: 'Gestión Administrativa',
        description: 'Matriculación, Salas, Pensiones y Caja.',
        icon: Shield,
        color: '#334155',
        href: '/dashboard/enrollment/matriculate',
        category: 'ADMIN'
    },
    {
        id: 'cloud',
        title: 'Archivos Cloud',
        description: 'Gestión de documentos compartidos.',
        icon: Folder,
        color: '#f97316',
        href: '/dashboard/intranet/cloud',
        category: 'COMM'
    },
    {
        id: 'mailbox',
        title: 'Correo Interno',
        description: 'Mensajería y correo corporativo institucional.',
        icon: Mail,
        color: '#8b5cf6',
        href: '/dashboard/intranet/mailbox',
        category: 'COMM'
    }
]

