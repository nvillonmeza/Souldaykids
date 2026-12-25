import { Card } from '@/components/ui/card'

export default function TasksPage() {
    return (
        <div className='h-[calc(100vh-120px)] flex flex-col gap-4'>
            <div className='flex justify-between items-center'>
                <h1 className='text-2xl font-bold'>Gestión de Tareas</h1>
                <p className='text-sm text-muted-foreground'>Asigna y supervisa las tareas de tu equipo.</p>
            </div>
            <Card className='flex-1 overflow-hidden border-none shadow-xl rounded-xl'>
                <iframe 
                    src='https://souldaykids.com/erp/app/task' 
                    className='w-full h-full border-none'
                    title='ERPNext Tasks'
                />
            </Card>
        </div>
    )
}
