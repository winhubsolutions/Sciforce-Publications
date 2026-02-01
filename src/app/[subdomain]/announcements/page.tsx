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

      <main className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full bg-slate-50">
        
        {/* Breadcrumb - Optional, can keep or remove for cleaner look. Let's remove for cleaner hero flow */}
        
        <div className="flex items-center gap-3 mb-10 border-b border-slate-200 pb-4">
             <div className="p-2 rounded-full bg-white shadow-sm border border-slate-100" style={{ color: primaryColor }}>
                <Calendar className="w-6 h-6" />
             </div>
             <h1 className="text-2xl font-bold text-slate-800">
                Latest News
             </h1>
        </div>

         {announcements.length === 0 ? (
            <div className="p-12 bg-white border border-slate-200 text-center text-slate-500 rounded-sm shadow-sm">
               <p className="text-lg font-medium mb-2">No Announcements Yet</p>
               <p className="text-sm">Check back later for updates from the editorial team.</p>
            </div>
         ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {announcements.map(ann => (
                <article key={ann.id} id={ann.id} className="bg-white p-8 rounded-sm shadow-sm border border-slate-200 hover:shadow-md transition-all duration-300 flex flex-col h-full group">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-4" style={{ color: primaryColor }}>
                        <span className="opacity-80">
                           {new Date(ann.datePosted).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </span>
                    </div>

                    <h2 className="text-xl font-serif font-bold text-slate-800 mb-4 group-hover:text-[#007ab2] transition-colors">
                        {ann.title}
                    </h2>
                    
                    <div className="prose prose-slate prose-sm max-w-none text-slate-600 leading-relaxed mb-6 flex-grow line-clamp-4">
                        {ann.content}
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-auto">
                        <Link 
                           href={`#${ann.id}`} // In a real app this might go to a dedicated page layout, but anchor is fine for now
                           className="text-sm font-bold flex items-center gap-2 hover:underline"
                           style={{ color: primaryColor }}
                        >
                           Read Update →
                        </Link>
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
