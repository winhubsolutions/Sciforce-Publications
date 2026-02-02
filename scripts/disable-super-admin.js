
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function update() {
  const email = 'admin@jbme.org';
  try {
    const result = await prisma.$executeRawUnsafe(`UPDATE "User" SET "isSuperUser" = false WHERE email = '${email}'`);
    console.log(`Updated ${email}. Rows affected: ${result}`);
    
    // Check final status
    const user = await prisma.$queryRawUnsafe(`SELECT email, "isSiteAdmin", "isSuperUser" FROM "User" WHERE email = '${email}'`);
    console.log('Final Status:', user[0]);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

update();
