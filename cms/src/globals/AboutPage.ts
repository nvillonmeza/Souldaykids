import type { GlobalConfig } from 'payload'

export const AboutPage: GlobalConfig = {
    slug: 'about-page',
    label: 'Página Nosotros',
    access: {
        read: () => true,
    },
    fields: [
        {
            name: 'hero',
            type: 'group',
            label: 'Encabezado (Hero)',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    label: 'Título de la Sección',
                    required: true,
                    defaultValue: '¿Quiénes Somos?',
                },
                {
                    name: 'subtitle',
                    type: 'textarea',
                    required: true,
                    defaultValue: 'Nuestra misión es cultivar corazones felices y mentes brillantes en un ambiente de amor, respeto y sana convivencia.',
                },
            ],
        },
        {
            name: 'history',
            type: 'group',
            label: 'Nuestra Historia',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    defaultValue: 'Nuestra Historia',
                },
                {
                    name: 'content',
                    type: 'textarea',
                    defaultValue: 'Nacimos con un sueño: crear el espacio que todo padre desearía para sus hijos. Un lugar donde la seguridad no esté reñida con la diversión, y donde el aprendizaje sea una aventura emocionante cada día.',
                },
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                    required: true,
                },
            ],
        },
        {
            name: 'directors',
            type: 'array',
            label: 'Equipo Directivo',
            minRows: 1,
            maxRows: 3,
            fields: [
                {
                    name: 'name',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'role',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'quote',
                    type: 'text',
                },
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                    required: true,
                },
            ],
        },
        {
            name: 'seo',
            type: 'group',
            label: 'SEO Nosotros',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    label: 'Meta Título',
                },
                {
                    name: 'description',
                    type: 'textarea',
                    label: 'Meta Descripción',
                },
            ],
        },
    ],
}
