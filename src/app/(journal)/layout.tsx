import { ReactNode } from 'react';
import { getCurrentJournal } from '@/lib/journal';
import { notFound } from 'next/navigation';

/**
 * Journal layout - validates subdomain and enforces journal context
 * Returns 404 if subdomain doesn't match an active journal
 */
export default async function JournalLayout({ children }: { children: ReactNode }) {
  const journal = await getCurrentJournal();
  
  // Strict enforcement: if no journal found, return 404
  if (!journal) {
    notFound();
  }
  
  return (
    <div className="journal-wrapper">
      {children}
    </div>
  );
}
