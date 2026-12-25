const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL || 'admin@sistema.edu';
  const fullName = process.env.SUPER_ADMIN_NAME || 'Super Admin';
  const plainPassword = process.env.SUPER_ADMIN_PASSWORD || 'password123';

  const encryptedPassword = await bcrypt.hash(plainPassword, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { encryptedPassword, fullName },
    create: { email, fullName, encryptedPassword },
    select: { id: true, email: true, fullName: true },
  });

  console.log('Super admin ready:', user.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
