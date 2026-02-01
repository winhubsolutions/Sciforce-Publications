import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.error('Usage: npx tsx scripts/assign-role.ts <email> <subdomain> <role>');
    console.error('Roles: ADMIN, EDITOR, REVIEWER, AUTHOR, READER');
    process.exit(1);
  }

  const [email, subdomain, roleStr] = args;
  const role = roleStr.toUpperCase() as Role;

  if (!Object.values(Role).includes(role)) {
    console.error(`Invalid role: ${roleStr}. Must be one of: ${Object.values(Role).join(', ')}`);
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`❌ User not found with email: ${email}`);
    process.exit(1);
  }

  const journal = await prisma.journal.findUnique({ where: { subdomain } });
  if (!journal) {
    console.error(`❌ Journal not found with subdomain: ${subdomain}`);
    process.exit(1);
  }

  await prisma.userJournalRole.upsert({
    where: {
      userId_journalId_role: {
        userId: user.id,
        journalId: journal.id,
        role: role
      }
    },
    update: {},
    create: {
      userId: user.id,
      journalId: journal.id,
      role: role
    }
  });

  console.log(`✅ Successfully assigned role ${role} to user ${email} for journal ${subdomain}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
