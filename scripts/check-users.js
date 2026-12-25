
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const users = await prisma.user.findMany({
            take: 5,
            select: {
                email: true,
                fullName: true,
                tenantUsers: {
                    select: {
                        role: true,
                        tenant: { select: { name: true, slug: true, id: true } }
                    }
                }
            }
        });

        console.log('--- USERS ---');
        console.log(JSON.stringify(users, null, 2));

        const tenants = await prisma.tenant.findMany({
            take: 5,
            select: { id: true, name: true, slug: true }
        });
        console.log('--- TENANTS ---');
        console.log(JSON.stringify(tenants, null, 2));

    } catch (e) {
        console.error('Error querying:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
