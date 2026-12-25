const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
    console.log('--- Fixing Tenants ---');

    // 1. Guarderia Sol -> DAYCARE / PRESCHOOL
    const gsol = await prisma.tenant.update({
        where: { slug: 'guarderia-sol' },
        data: {
            institutionType: 'DAYCARE',
            educationLevel: 'PRESCHOOL'
        }
    });
    console.log('Updated Guarderia Sol:', gsol.name, gsol.institutionType, gsol.educationLevel);

    // 2. Colegio Faro -> K12 / SCHOOL
    const cfaro = await prisma.tenant.update({
        where: { slug: 'colegio-faro' },
        data: {
            institutionType: 'K12',
            educationLevel: 'SCHOOL'
        }
    });
    console.log('Updated Colegio Faro:', cfaro.name, cfaro.institutionType, cfaro.educationLevel);

    // 3. Universidad Andina -> UNIVERSITY / UNIVERSITY
    const uandina = await prisma.tenant.update({
        where: { slug: 'uandina' },
        data: {
            institutionType: 'UNIVERSITY',
            educationLevel: 'UNIVERSITY'
        }
    });
    console.log('Updated Universidad Andina:', uandina.name, uandina.institutionType, uandina.educationLevel);

    console.log('--- Done ---');
}

run()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
