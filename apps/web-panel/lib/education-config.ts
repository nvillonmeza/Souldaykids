// Default color palettes by education level (fallback only)
export const defaultPalettes = {
    PRESCHOOL: {
        primary: '#ec4899',      // Pink
        secondary: '#f59e0b',    // Amber
        accent: '#8b5cf6',       // Purple
    },
    SCHOOL: {
        primary: '#2563eb',      // Blue
        secondary: '#4f46e5',    // Indigo
        accent: '#06b6d4',       // Cyan
    },
    UNIVERSITY: {
        primary: '#1f2937',      // Gray-800
        secondary: '#4b5563',    // Gray-600
        accent: '#6366f1',       // Indigo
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

export const educationConfig = {
    PRESCHOOL: {
        name: 'Guardería/Inicial',
        terminology: {
            course: 'Sala',
            courses: 'Salas',
            teacher: 'Tía/Miss',
            teachers: 'Cuidadores',
            grade: 'Hito',
            grades: 'Hitos',
            subject: 'Actividad',
            subjects: 'Actividades',
            student: 'Alumno',
            students: 'Alumnos',
        },
        features: {
            dailyLogs: true,
            grades: false,
            attendance: true,
            tasks: false,
            finance: true,
            medical: true,
        }
    },
    SCHOOL: {
        name: 'Colegio',
        terminology: {
            course: 'Curso',
            courses: 'Cursos',
            teacher: 'Profesor/Lic',
            teachers: 'Profesores',
            grade: 'Nota',
            grades: 'Notas',
            subject: 'Materia',
            subjects: 'Materias',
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
        }
    },
    UNIVERSITY: {
        name: 'Universidad',
        terminology: {
            course: 'Carrera',
            courses: 'Carreras',
            teacher: 'Cátedra',
            teachers: 'Docentes',
            grade: 'Crédito',
            grades: 'Calificaciones',
            subject: 'Materia',
            subjects: 'Materias',
            student: 'Estudiante',
            students: 'Estudiantes',
        },
        features: {
            dailyLogs: false,
            grades: true,
            attendance: true,
            tasks: true,
            finance: true,
            medical: false,
        }
    }
} as const

export type EducationLevel = keyof typeof educationConfig
