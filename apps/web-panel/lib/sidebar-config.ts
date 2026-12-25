import {
    Users, Utensils, Baby, Heart, DollarSign,
    Calendar, FileText, Mail, Megaphone,
    UserPlus, CreditCard, LayoutGrid, ClipboardList, Settings,
    Image as ImageIcon, Gift, MessageSquare, Shield, ExternalLink
} from 'lucide-react'

export const SIDEBAR_MODULES: Record<string, any[]> = {
    education: [
        {
            title: 'CUIDADO DEL NIÑO',
            items: [
                { href: '/dashboard/enrollment/students', label: 'ALUMNOS/NIÑOS', icon: Baby },
                { href: '/dashboard/medical', label: 'FICHA MÉDICA', icon: Heart },
                { href: '/dashboard/attendance', label: 'ASISTENCIA DIARIA', icon: ClipboardList },
                { href: '/dashboard/preschool/daily-logs', label: 'BITÁCORA DE CUIDADO', icon: Utensils },
            ]
        },
        {
            title: 'ADMINISTRACIÓN',
            items: [
                { href: '/dashboard/enrollment/matriculate', label: 'MATRICULACIÓN', icon: UserPlus },
                { href: '/dashboard/academic/courses', label: 'SALAS Y GRUPOS', icon: LayoutGrid },
                { href: '/dashboard/finance/fees', label: 'PENSIONES/COBROS', icon: CreditCard },
                { href: '/dashboard/finance/payments', label: 'REGISTRO DE PAGOS', icon: DollarSign },
                { href: '/dashboard/bulletin', label: 'CARTELERA', icon: Megaphone },
                { href: '/dashboard/messages', label: 'MENSAJERÍA', icon: MessageSquare },
                { href: '/dashboard/gallery', label: 'GALERÍA', icon: ImageIcon },
                { href: '/dashboard/benefits', label: 'CONVENIOS Y BENEFICIOS', icon: Gift },
            ]
        }
    ],
    hr: [
        {
            title: 'Personal y RRHH',
            items: [
                { href: '/dashboard/intranet/users', label: 'Directorio Personal', icon: Users },
                { href: '/dashboard/hr/attendance', label: 'Asistencia Staff', icon: Calendar },
                { href: '/dashboard/hr/schedules', label: 'Horarios Staff', icon: Calendar },
            ]
        }
    ],
    projects: [
        {
            title: 'Gestión Interna',
            items: [
                { href: '/dashboard/projects', label: 'Proyectos', icon: FileText },
                { href: '/dashboard/tasks', label: 'Tareas', icon: FileText },
            ]
        }
    ],
    intranet: [
        {
            title: 'Comunicación y Cloud',
            items: [
                { href: '/dashboard/intranet/mailbox', label: 'Correo', icon: Mail },
                { href: '/dashboard/intranet/cloud', label: 'Archivos', icon: FileText },
                { href: '/dashboard/intranet/corporate-mail', label: 'Cuentas Corporativas', icon: Shield },
                { href: 'https://mail.souldaykids.com', label: 'Webmail', icon: ExternalLink, external: true },
                { href: '/dashboard/settings', label: 'Config. Visual', icon: Settings },
                { href: '/dashboard/intranet/web-admin', label: 'Diseño Web', icon: LayoutGrid },
            ]
        }
    ]
}
