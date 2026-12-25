import { Card } from '@/components/ui/card'

export default function ProjectsPage() {
    return (
        <div className='h-[calc(100vh-120px)] flex flex-col gap-4'>
            <div className='flex justify-between items-center'>
                <h1 className='text-2xl font-bold'>Gestión de Proyectos</h1>
                <p className='text-sm text-muted-foreground'>Controla los proyectos de tu empresa en tiempo real.</p>
            </div>
            <Card className='flex-1 overflow-hidden border-none shadow-xl rounded-xl'>
                <iframe 
                    src='https://souldaykids.com/erp/app/project' 
                    className='w-full h-full border-none'
                    title='ERPNext Projects'
                />
            </Card>
        </div>
    )
}
