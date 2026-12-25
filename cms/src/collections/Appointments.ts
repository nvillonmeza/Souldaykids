import type { CollectionConfig } from 'payload'

export const Appointments: CollectionConfig = {
    slug: 'appointments',
    admin: {
        useAsTitle: 'childName',
        defaultColumns: ['childName', 'parentName', 'date', 'status'],
    },
    access: {
        read: () => true, // En un caso real tal vez solo admin lee, pero aquí para simplicidad de lectura 
        create: () => true, // Para recibir desde la web pública
    },
    fields: [
        {
            name: 'status',
            type: 'select',
            label: 'Estado de la Cita',
            defaultValue: 'pending',
            options: [
                { label: 'Pendiente', value: 'pending' },
                { label: 'Confirmada', value: 'confirmed' },
                { label: 'Asistió', value: 'attended' },
                { label: 'Cancelada', value: 'cancelled' },
            ],
            required: true,
            admin: {
                position: 'sidebar',
            }
        },
        {
            name: 'parentName',
            type: 'text',
            label: 'Nombre del Representante',
            required: true,
        },
        {
            name: 'childName',
            type: 'text',
            label: 'Nombre del Niño/a',
            required: true,
        },
        {
            name: 'childAge',
            type: 'text',
            label: 'Edad del Niño/a',
            required: true,
        },
        {
            name: 'email',
            type: 'email',
            label: 'Correo',
            required: true,
        },
        {
            name: 'phone',
            type: 'text',
            label: 'Teléfono',
            required: true,
        },
        {
            name: 'program',
            type: 'text',
            label: 'Programa de Interés',
            required: true,
        },
        {
            name: 'date',
            type: 'date',
            label: 'Día de la Visita',
            required: true,
        },
        {
            name: 'time',
            type: 'text',
            label: 'Hora Preferida',
            required: true,
        },
        {
            name: 'message',
            type: 'textarea',
            label: 'Comentarios Adicionales',
        },
    ],
}
