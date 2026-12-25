// @ts-nocheck
import { PrismaClient, InstitutionType, TenantRegime, TenantPlan } from '@prisma/client';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from project root (apps/api/.env or root .env)
dotenv.config({ path: resolve(__dirname, '../.env') });

console.log('Database URL:', process.env.DATABASE_URL); // Debug

const prisma = new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL,
});

async function main() {
    const tenantConfig = {
        name: 'Academia Test',
        slug: 'test-academy',
        institutionType: InstitutionType.ACADEMY,
        ruc: '1234567890001',
        regime: TenantRegime.COSTA,
        plan: TenantPlan.FREE,
    };

    try {
        // Explicitly connect to fail early if config is wrong
        await prisma.$connect();
        console.log('Connected to database');

        const existing = await prisma.tenant.findUnique({
            where: { slug: tenantConfig.slug },
        });

        if (!existing) {
            const tenant = await prisma.tenant.create({
                data: tenantConfig,
            });
            console.log('Created tenant:', tenant);
        } else {
            console.log('Tenant already exists:', existing);
        }
    } catch (e) {
        console.error('Error:', e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
