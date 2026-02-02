
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createSuperUser() {
  const email = 'tech-support@sciforce.org';
  const password = 'tech-access-2026!';
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        isSuperUser: true,
        isSiteAdmin: true,
      },
      create: {
        email,
        fullName: 'Technical Support Node',
        passwordHash,
        isSuperUser: true,
        isSiteAdmin: true,
        country: 'US',
        affiliation: 'SciForce Core Tech Team',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any,
    });

    console.log('--- TECHNICAL ACCOUNT GENERATED ---');
    console.log(`Email: ${user.email}`);
    console.log(`Password: ${password}`);
    console.log('-----------------------------------');
  } catch (error) {
    console.error('Error creating superuser:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperUser();
