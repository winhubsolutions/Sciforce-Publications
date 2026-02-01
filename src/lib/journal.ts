import { headers } from 'next/headers';
import prisma from './prisma';
import { Prisma } from '@prisma/client';

export type JournalWithMenus = Prisma.JournalGetPayload<{
  include: {
    navigationMenus: {
      include: {
        page: true
      }
    },
    staticPages: true
  }
}>;

/**
 * Get the current journal based on subdomain from middleware
 */
export async function getCurrentJournal(): Promise<JournalWithMenus | null> {
  const headersList = await headers();
  const subdomain = headersList.get('x-journal-subdomain');
  
  if (!subdomain) {
    return null;
  }
  
  const journal = await prisma.journal.findUnique({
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
  
  return journal as JournalWithMenus | null;
}

/**
 * Get journal by subdomain (existing function - kept for compatibility)
 */
export async function getJournalBySubdomain(subdomain: string): Promise<JournalWithMenus | null> {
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
  }) as JournalWithMenus | null;
}
