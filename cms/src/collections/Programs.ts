import type { CollectionConfig } from 'payload'

export const Programs: CollectionConfig = {
    slug: 'programs',
    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'ageRange', 'updatedAt', '_status'],
    },
    versions: {
        drafts: true,
    },
    access: {
        read: ({ req }) => {
            // If user is logged in, show drafts. Otherwise only published.
            if (req.user) return true;
            return {
                _status: {
                    equals: 'published',
                },
            };
        },
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
        },
        {
            name: 'ageRange',
            type: 'text',
            required: true,
        },
        {
            name: 'description',
            type: 'textarea',
            required: true,
        },
        {
            name: 'color',
            type: 'text',
            required: true,
            defaultValue: '#FF5A5F',
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
            required: true,
        },
        {
            name: 'features',
            type: 'array',
            fields: [
                {
                    name: 'feature',
                    type: 'text',
                },
            ],
        },
        {
            name: 'seo',
            type: 'group',
            label: 'SEO y Metadatos',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    label: 'Meta Título (Google)',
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
