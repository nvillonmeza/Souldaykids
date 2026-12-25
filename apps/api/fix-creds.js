const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixCredentials() {
  console.log('Fixing credentials...');
  const tenant = await prisma.tenant.findUnique({ where: { slug: 'souldaykids.com' } });
  if (!tenant) {
      console.log('Trying tenant-001...');
      const tenant001 = await prisma.tenant.findUnique({ where: { id: 'tenant-001' } });
      if (!tenant001) return console.log('No tenant found');
      return await processTenant(tenant001.id);
  }
  return await processTenant(tenant.id);
}

async function processTenant(tenantId) {
  const guardians = await prisma.guardian.findMany({
    where: { tenantId: tenantId },
    include: { user: true }
  });

  let fixedCount = 0;
  for (const guardian of guardians) {
    if (!guardian.userId) continue;
    
    const tenantUser = await prisma.tenantUser.findFirst({
      where: { tenantId: tenantId, userId: guardian.userId }
    });

    if (!tenantUser) {
      console.log('Fixing guardian:', guardian.user.email);
      await prisma.tenantUser.create({
        data: {
          tenantId: tenantId,
          userId: guardian.userId,
          role: 'GUARDIAN',
          status: 'ACTIVE'
        }
      });
      fixedCount++;
    }
  }
  console.log('Fixed count:', fixedCount);
}

fixCredentials().catch(console.error).finally(() => prisma.$disconnect());
