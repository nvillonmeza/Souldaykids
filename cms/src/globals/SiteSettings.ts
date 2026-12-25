import type { GlobalConfig } from 'payload'
import fs from 'fs'
import path from 'path'

export const SiteSettings: GlobalConfig = {
    slug: 'site-settings',
    label: 'Información y Contacto',
    admin: {
        hideAPIURL: true,
    },
    access: {
        read: () => true,
    },
    hooks: {
        afterChange: [
            async ({ doc }) => {
                const filePath = '/app/shared-data/settings.json'
                try {
                    fs.writeFileSync(filePath, JSON.stringify(doc))
                } catch (err) {
                    console.error('[ERROR] Failed to write settings to file:', err)
                }
            }
        ]
    },
    fields: [
        {
            name: 'banners',
            type: 'array',
            label: 'Banners y Anuncios (Carrousel)',
            admin: {
                description: 'Gestione las promociones o anuncios principales que aparecen en la cabecera.',
            },
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    label: 'Título del Anuncio (opcional)',
                },
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Imagen del Banner',
                    required: true,
                },
                {
                    name: 'link',
                    type: 'text',
                    label: 'Enlace al hacer clic (URL opcional)',
                },
                {
                    name: 'active',
                    type: 'checkbox',
                    label: '¿Mostrar este banner?',
                    defaultValue: true,
                }
            ],
        },
        {
            name: 'whatsappNumbers',
            type: 'array',
            label: 'Números de WhatsApp',
            fields: [
                {
                    name: 'number',
                    type: 'text',
                    label: 'Número (sin espacios, ej: 593999999999)',
                    required: true,
                },
                {
                    name: 'label',
                    type: 'text',
                    label: 'Etiqueta (ej: Admisiones)',
                }
            ],
        },
        {
            name: 'contactEmail',
            type: 'email',
            label: 'Correo de Contacto',
            required: true,
            defaultValue: 'hola@souldaykids.com',
        },
        {
            name: 'address',
            type: 'text',
            label: 'Dirección Física',
            defaultValue: 'Av. Principal, Ciudad',
        },
        {
            name: 'googleMapsEmbed',
            type: 'textarea',
            label: 'Código de Google Maps (Iframe)',
            admin: {
                description: 'Pega aquí el código <iframe...> que te da Google Maps para tu ubicación.',
            }
        },
        {
            name: 'socialMedia',
            type: 'group',
            label: 'Redes Sociales',
            fields: [
                {
                    name: 'instagram',
                    type: 'text',
                    label: 'URL de Instagram',
                },
                {
                    name: 'facebook',
                    type: 'text',
                    label: 'URL de Facebook',
                },
                {
                    name: 'youtube',
                    type: 'text',
                    label: 'URL de YouTube',
                },
            ],
        },
        {
            name: 'seo',
            type: 'group',
            label: 'SEO General del Sitio',
            fields: [
                {
                    name: 'baseUrl',
                    type: 'text',
                    label: 'URL Base del Sitio',
                    defaultValue: 'https://souldaykids.com',
                },
                {
                    name: 'siteTitle',
                    type: 'text',
                    label: 'Título General',
                    defaultValue: 'SoulDay Kids - Donde el Corazón y la Mente Crecen Juntos',
                },
                {
                    name: 'siteDescription',
                    type: 'textarea',
                    label: 'Descripción General',
                },
            ],
        },
    ],
}
