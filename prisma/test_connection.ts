
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const journal = await prisma.journal.findFirst();
    console.log('Journal found:', journal?.subdomain);
    console.log('Thumbnail URL property exists:', 'thumbnailUrl' in (journal || {}));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
