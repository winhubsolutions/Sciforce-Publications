import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const STANDARD_SUBJECTS = [
  'Agriculture',
  'Medicine',
  'Science',
  'Technology',
  'Social Sciences',
  'Arts & Humanities',
  'Education',
  'Law',
  'History',
  'Philosophy',
  'Psychology',
  'Biology',
  'Chemistry',
  'Physics',
  'Engineering',
  'Economics',
  'Business',
  'Computer Science',
  'Environmental Science',
  'Health Sciences'
];

async function main() {
  console.log('Seed: Checking journals and articles...');
  
  const journals = await prisma.journal.findMany();
  const articles = await prisma.submission.findMany({
      where: { status: 'PUBLISHED' }
  });

  if (journals.length === 0 && articles.length === 0) {
    console.log('Seed: No journals or articles found to tag. Please add some first.');
    return;
  }

  console.log(`Seed: Found ${journals.length} journals and ${articles.length} articles.`);

  // Create some categories and link to journals
  for (const journal of journals) {
    const randomSubjectCount = Math.floor(Math.random() * 3) + 1;
    const selectedSubjects = [...STANDARD_SUBJECTS].sort(() => 0.5 - Math.random()).slice(0, randomSubjectCount);
    
    for (const subName of selectedSubjects) {
        // Find or create category
        let category = await prisma.category.findFirst({
            where: { name: subName, journalId: journal.id }
        });
        
        if (!category) {
            category = await prisma.category.create({
                data: {
                    name: subName,
                    path: subName.toLowerCase().replace(/ /g, '-'),
                    journalId: journal.id
                }
            });
        }
        
        // Ensure journal is linked to category (via journalId in Category)
        console.log(`Seed: Added subject "${subName}" to journal "${journal.name}"`);
    }
  }

  // Update articles with subjects
  for (const article of articles) {
    const randomSubjectCount = Math.floor(Math.random() * 3) + 1;
    const selectedSubjects = [...STANDARD_SUBJECTS].sort(() => 0.5 - Math.random()).slice(0, randomSubjectCount);
    
    await prisma.submission.update({
        where: { id: article.id },
        data: { subjects: selectedSubjects }
    });
    console.log(`Seed: Added subjects [${selectedSubjects.join(', ')}] to article "${article.title}"`);
  }

  console.log('Seed: Done!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
