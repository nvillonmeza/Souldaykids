import type { GlobalConfig } from 'payload'

export const HomePage: GlobalConfig = {
    slug: 'home-page',
    label: 'Página de Inicio',
    access: {
        read: () => true,
    },
    fields: [
        {
            name: 'hero',
            type: 'group',
            label: 'Sección Principal (Hero)',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    label: 'Título Principal',
                    defaultValue: 'Donde el Corazón y la Mente Crecen Juntos',
                    required: true,
                },
                {
                    name: 'subtitle',
                    type: 'textarea',
                    label: 'Subtítulo o Descripción',
                    defaultValue: 'Centro de Desarrollo Infantil SoulDay Kids: Cuidado amoroso y educación de calidad para tus hijos.',
                },
                {
                    name: 'bgImage',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Imagen de Fondo del Hero',
                },
                {
                    name: 'ctaLabel',
                    type: 'text',
                    label: 'Texto del Botón Principal',
                    defaultValue: 'Inscríbete Ahora',
                }
            ],
        },
        {
            name: 'features',
            type: 'array',
            label: 'Características / Por qué elegirnos',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    label: 'Título',
                },
                {
                    name: 'description',
                    type: 'textarea',
                    label: 'Descripción',
                },
                {
                    name: 'icon',
                    type: 'upload',
                    relationTo: 'media',
                    label: 'Icono',
                }
            ],
        },
        {
            name: 'marketingBanners',
            type: 'array',
            label: 'Banners Publicitarios Intermedios',
            fields: [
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
                    label: 'Enlace (opcional)',
                },
                {
                    name: 'active',
                    type: 'checkbox',
                    label: 'Mostrar',
                    defaultValue: true,
                }
            ],
        }
    ],
}
