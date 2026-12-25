const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('password123', 10);
    const tenantId = '53198bd9-66bb-4e1f-a2ff-f805ef50a4c5'; // Academia Test

    // Create Teacher
    const teacher = await prisma.user.upsert({
        where: { email: 'teacher@test.com' },
        update: {},
        create: {
            email: 'teacher@test.com',
            fullName: 'Miss Maria (Maestra)',
            encryptedPassword: password
        }
    });

    await prisma.tenantUser.upsert({
        where: { id: 'teacher-link' },
        update: { role: 'TEACHER' },
        create: {
            id: 'teacher-link',
            tenantId,
            userId: teacher.id,
            role: 'TEACHER',
            status: 'ACTIVE'
        }
    });

    // Create Guardian (Parent)
    const parent = await prisma.user.upsert({
        where: { email: 'parent@test.com' },
        update: {},
        create: {
            email: 'parent@test.com',
            fullName: 'Sr. Roberto (Padre)',
            encryptedPassword: password
        }
    });

    await prisma.tenantUser.upsert({
        where: { id: 'parent-link' },
        update: { role: 'GUARDIAN' },
        create: {
            id: 'parent-link',
            tenantId,
            userId: parent.id,
            role: 'GUARDIAN',
            status: 'ACTIVE'
        }
    });

    console.log('Roles created and associated.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
