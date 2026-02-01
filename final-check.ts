
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Verifying final database state...');
    
    // Check Journal Table
    const journalCount = await prisma.journal.count();
    console.log(`Journals found: ${journalCount}`);
    
    const jbme = await prisma.journal.findUnique({ where: { subdomain: 'jbme' } });
    if (jbme) console.log('✅ Journal "jbme" exists.');
    else console.error('❌ Journal "jbme" MISSING.');

    // Check SiteSetting Table
    const settingsCount = await prisma.siteSetting.count();
    console.log(`Site settings found: ${settingsCount}`);
    if (settingsCount > 0) console.log('✅ Site settings exist.');
    else console.error('❌ Site settings MISSING.');

  } catch (e) {
    console.error('SERVER ERROR: Database check failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
