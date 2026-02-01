
import prisma from './src/lib/prisma';

async function main() {
  const subdomain = process.argv[2];
  
  if (!subdomain) {
    console.log("Please provide a subdomain argument.");
    console.log("Usage: npx tsx update_journal_contact.ts <subdomain>");
    
    // List available journals
    const journals = await prisma.journal.findMany({ 
        select: { id: true, name: true, subdomain: true } 
    });
    console.log("\nAvailable Journals:");
    journals.forEach(j => console.log(`- ${j.name} (${j.subdomain})`));
    return;
  }

  console.log(`Updating contact info for journal with subdomain: ${subdomain}...`);

  const journal = await prisma.journal.update({
    where: { subdomain },
    data: {
      contactName: "Dr. Sarah Mitchell",
      contactAffiliation: "Department of Biomedical Engineering, Tech University",
      contactEmail: "editor@jbme.sciforce.org",
      contactPhone: "+1 (555) 123-4567",
      contactAddress: "123 Research Parkway\nSuite 400\nInnovation District, CA 94043\nUSA",
      supportName: "Journal Support Team",
      supportEmail: "support@sciforce.org",
      supportPhone: "+1 (555) 987-6543"
    }
  });

  console.log(`Successfully updated contact info for ${journal.name} (${journal.subdomain})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
