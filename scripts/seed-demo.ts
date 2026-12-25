import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding demo data...');

    const tenantSlug = 'demo-school';

    // Creates a School Tenant if not exists
    const tenant = await prisma.tenant.upsert({
        where: { slug: tenantSlug },
        update: {},
        create: {
            name: 'Academia Demo',
            slug: tenantSlug,
            ruc: '0990000000001',
            institutionType: 'K12',
            educationLevel: 'SCHOOL',
            regime: 'COSTA',
            plan: 'PRO',
            // Added required fields or defaults if any missing
        }
    });

    console.log('Tenant:', tenant.name);

    // Seed 10 Students
    for (let i = 1; i <= 10; i++) {
        const s = await prisma.student.create({
            data: {
                tenantId: tenant.id,
                firstName: `Estudiante ${i}`,
                lastName: 'Demo',
                dateOfBirth: new Date('2015-01-01'),
                gender: 'M',
                enrollmentCode: `STD-${1000 + i}`
            }
        });

        // Create Invoice for each
        await prisma.invoice.create({
            data: {
                tenantId: tenant.id,
                studentId: s.id,
                concept: 'Pensión Abril',
                amount: 150.00,
                dueDate: new Date('2026-04-10'),
                status: i % 2 === 0 ? 'PENDING' : 'PAID'
            }
        });
    }

    console.log('Seeded 10 students with invoices.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
