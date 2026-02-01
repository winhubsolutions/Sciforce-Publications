import prisma from "@/lib/prisma";
import { getJournalBySubdomain, JournalWithMenus } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar } from "lucide-react";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { Metadata } from "next";

import { getNavigationMenu, getFooterMenu } from "@/lib/navigation-utils";
import StatTracker from "@/components/stats/StatTracker";

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}): Promise<Metadata> {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  if (!journal) {
    return { title: 'Journal Not Found' };
  }

  return {
    title: `Announcements | ${journal.name}`,
    description: `Latest announcements and news from ${journal.name}`,
    openGraph: {
      title: `Announcements | ${journal.name}`,
      description: `Latest announcements and news from ${journal.name}`,
      type: 'website'
    }
  };
}

export default async function AnnouncementsPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain) as JournalWithMenus;
  const user = await getCurrentUser();
  
  if (!journal) notFound();

  const announcements = await prisma.announcement.findMany({
    where: { 
      journalId: journal.id,
      isPublic: true 
    },
    orderBy: { datePosted: 'desc' }
  });

  // Prepare Menu Items
  const menuItems = getNavigationMenu(journal.navigationMenus);
  const footerItems = getFooterMenu(journal.navigationMenus);
  const primaryColor = journal.primaryColor || "#007ab2";

  return (
    <div className="min-h-screen bg-white font-sans text-[#333] flex flex-col">
      <PublicNavbar 
        title={journal.name}
        logoUrl={journal.logoUrl}
        primaryColor={primaryColor}
        menuItems={menuItems}
        user={user}
        dashboardUrl="/dashboard"
      />

      <StatTracker 
        journalId={journal.id} 
        type="ANNOUNCEMENTS" 
      />

      <PublicHero
        title="Announcements"
        description={`Latest news and updates from ${journal.name}`}
        show={true}
        primaryColor={primaryColor}
        heroBackgroundUrl={journal.heroBackgroundUrl}
      />

      <main className="max-w-[1000px] mx-auto px-4 py-8 flex-1 w-full">
        
        {/* Breadcrumb */}
        <nav className="text-sm text-[#666] mb-8">
            <Link href="/" className="hover:underline" style={{ color: primaryColor }}>Home</Link>
            <span className="mx-2">/</span>
            <span className="text-[#333] font-bold">Announcements</span>
        </nav>

        <h1 className="text-2xl font-serif font-bold text-[#333] mb-8 border-b-2 border-slate-200 pb-4">
             All Announcements
        </h1>

         {announcements.length === 0 ? (
            <div className="p-12 bg-slate-50 border border-slate-200 text-center text-slate-500 rounded-sm">
               <p className="text-lg mb-2">No Announcements Yet</p>
               <p className="text-sm">Check back later for updates and news.</p>
            </div>
         ) : (
            <div className="space-y-10">
                {announcements.map(ann => (
                <article key={ann.id} id={ann.id} className="pb-8 border-b border-slate-200 last:border-0">
                    <h2 className="text-xl font-serif font-bold text-[#333] mb-3 hover:underline">
                        <Link href={`#${ann.id}`} style={{ color: primaryColor }}>
                          {ann.title}
                        </Link>
                    </h2>
                    
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wide mb-4">
                        <Calendar className="w-4 h-4" />
                        {new Date(ann.datePosted).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    
                    <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {ann.content}
                    </div>
                </article>
                ))}
            </div>
         )}
      </main>

      <PublicFooter 
        siteTitle={journal.name}
        content={journal.footerContent}
        links={footerItems} 
      />
    </div>
  );
}
