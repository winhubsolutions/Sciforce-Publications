import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar } from "lucide-react";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { Metadata } from "next";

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
  const journal = await getJournalBySubdomain(subdomain);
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
  const menuItems = journal.navigationMenus?.length > 0
    ? journal.navigationMenus.map(item => ({
        label: item.label,
        url: item.url || (item.pageId ? `/page/${item.page?.path}` : '#')
      }))
    : [
        { label: "Current", url: "/" },
        { label: "Archives", url: "/issue/archive" },
        { label: "Announcements", url: "/announcements" },
        { label: "About", url: "/about" },
    ];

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

      <PublicHero
        title="Announcements"
        description={`Latest news and updates from ${journal.name}`}
        show={true}
        primaryColor={primaryColor}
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
        links={[
            { label: "About", url: "/about" },
            { label: "Contact", url: "/contact" }
        ]} 
      />
    </div>
  );
}
