const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const ALLOWED_MIMES = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const FIELDS = [
  'studentPhotoUrl',
  'fatherSignatureUrl',
  'motherSignatureUrl',
  'repSignatureUrl',
  'signatureUrl',
];

function sanitizeSegment(seg) {
  return (seg || 'default').replace(/[^a-zA-Z0-9_-]/g, '') || 'default';
}

async function main() {
  const prisma = new PrismaClient();
  let rowsUpdated = 0;
  let filesWritten = 0;
  let bytesExtracted = 0;
  let sampleUrl = null;

  try {
    const admissions = await prisma.studentAdmission.findMany();
    for (const adm of admissions) {
      const updates = {};
      const safeTenant = sanitizeSegment(adm.tenantId);
      const safeId = sanitizeSegment(adm.id);
      const outDir = path.resolve(process.cwd(), 'uploads', 'tenants', safeTenant, 'admissions');

      for (const field of FIELDS) {
        const val = adm[field];
        if (!val || typeof val !== 'string' || !val.startsWith('data:image/')) continue;

        const match = val.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
        if (!match) continue;

        const mime = match[1].toLowerCase();
        const ext = ALLOWED_MIMES[mime];
        if (!ext) continue;

        const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
        if (!buffer.length) continue;

        if (!fs.existsSync(outDir)) {
          fs.mkdirSync(outDir, { recursive: true });
        }

        const filename = `${safeId}-${field}.${ext}`;
        const filePath = path.join(outDir, filename);
        fs.writeFileSync(filePath, buffer);

        const publicUrl = `/uploads/tenants/${safeTenant}/admissions/${filename}`;
        updates[field] = publicUrl;
        filesWritten += 1;
        bytesExtracted += buffer.length;
        if (!sampleUrl) sampleUrl = publicUrl;
      }

      if (Object.keys(updates).length > 0) {
        await prisma.studentAdmission.update({
          where: { id: adm.id },
          data: updates,
        });
        rowsUpdated += 1;
      }
    }

    console.log(JSON.stringify({ rowsUpdated, filesWritten, bytesExtracted, sampleUrl }, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Migration error:', err);
  process.exit(1);
});
