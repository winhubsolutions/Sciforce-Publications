import { headers } from 'next/headers';
import prisma from './prisma';

/**
 * Get the current journal based on subdomain from middleware
 */
export async function getCurrentJournal() {
  const headersList = await headers();
  const subdomain = headersList.get('x-journal-subdomain');
  
  if (!subdomain) {
    return null;
  }
  
  const journal = await prisma.journal.findUnique({
    where: { subdomain }
  });
  
  return journal;
}

/**
 * Get journal by subdomain (existing function - kept for compatibility)
 */
export async function getJournalBySubdomain(subdomain: string) {
  return await prisma.journal.findUnique({
    where: { subdomain },
    include: {
      navigationMenus: {
        orderBy: { order: 'asc' },
        include: {
          page: true
        }
      },
      staticPages: true
    }
  });
}
