import type { CollectionConfig } from 'payload'

export const ContactMessages: CollectionConfig = {
    slug: 'contact-messages',
    admin: {
        useAsTitle: 'name',
        defaultColumns: ['name', 'email', 'createdAt'],
    },
    access: {
        read: () => true,
        create: () => true, // Para recibir mensajes desde la web
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            label: 'Nombre completo',
            required: true,
        },
        {
            name: 'email',
            type: 'email',
            label: 'Correo Electrónico',
            required: true,
        },
        {
            name: 'phone',
            type: 'text',
            label: 'Teléfono',
            required: true,
        },
        {
            name: 'message',
            type: 'textarea',
            label: 'Mensaje',
            required: true,
        },
        {
            name: 'readed',
            type: 'checkbox',
            label: 'Mensaje Leído',
            defaultValue: false,
            admin: {
                position: 'sidebar',
            }
        }
    ],
}
