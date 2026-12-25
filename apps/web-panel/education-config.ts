// Default color palettes by education level - Default brand for SoulDay Kids
export const defaultPalettes = {
    PRESCHOOL: {
        primary: '#0ea5e9',      // SoulDay Sky Blue
        secondary: '#6366f1',    // Indigo Accent
        accent: '#10b981',       // Success Green
    },
    SCHOOL: {
        primary: '#2563eb',
        secondary: '#4f46e5',
        accent: '#06b6d4',
    },
    UNIVERSITY: {
        primary: '#1f2937',
        secondary: '#4b5563',
        accent: '#6366f1',
    }
}

export interface TenantSettings {
    logoUrl?: string
    colors?: {
        primary: string
        secondary: string
        accent: string
        sidebar?: string
        sidebarText?: string
    }
    gradingRules?: any
    [key: string]: any
}

// Configuration for educational levels - Modular focus for SoulDay
export const educationConfig = {
    PRESCHOOL: {
        id: 'preschool',
        name: 'Guardería e Inicial (1-2)',
        terminology: {
            course: 'Sala',
            courses: 'Salas de Desarrollo',
            teacher: 'Miss / Parvularia',
            teachers: 'Tías y Docentes',
            grade: 'Hito de Aprendizaje',
            grades: 'Registro de Logros',
            subject: 'Área de Desarrollo',
            subjects: 'Actividades Pedagógicas',
            student: 'Niño/a',
            students: 'Párvulos',
        },
        features: {
            dailyLogs: true,
            grades: true, // Used for skills tracking
            attendance: true,
            tasks: false,
            finance: true,
            medical: true,
        },
        active: true,
    },
    SCHOOL: {
        id: 'school',
        name: 'Colegio (Base)',
        terminology: {
            course: 'Grado',
            courses: 'Grados Académicos',
            teacher: 'Profesor',
            teachers: 'Plantel Docente',
            grade: 'Calificación',
            grades: 'Boletines',
            subject: 'Materia',
            subjects: 'Malla Curricular',
            student: 'Estudiante',
            students: 'Estudiantes',
        },
        features: {
            dailyLogs: false,
            grades: true,
            attendance: true,
            tasks: true,
            finance: true,
            medical: true,
        },
        active: false, // Disabled for SoulDay Kids Focus
    }
} as const

export type EducationLevel = keyof typeof educationConfig
