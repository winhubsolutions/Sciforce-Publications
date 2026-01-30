import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { Metadata } from "next";
import Image from "next/image";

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
    title: `Archives | ${journal.name}`,
    description: `Browse all published issues of ${journal.name}`,
    openGraph: {
      title: `Archives | ${journal.name}`,
      description: `Browse all published issues of ${journal.name}`,
      type: 'website'
    }
  };
}

export default async function IssueArchivePage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  const user = await getCurrentUser();
  
  if (!journal) notFound();

  const issues = await prisma.issue.findMany({
    where: { 
      journalId: journal.id,
      isPublished: true 
    },
    include: { 
      volume: true,
      _count: {
        select: { articles: { where: { status: "PUBLISHED" } } }
      }
    },
    orderBy: { datePublished: 'desc' },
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
        title="Archives"
        description={`Browse all published issues of ${journal.name}`}
        show={true}
        primaryColor={primaryColor}
      />

      <main className="max-w-[1200px] mx-auto px-4 py-8 flex-1 w-full">
        
        {/* Breadcrumb */}
        <nav className="text-sm text-[#666] mb-6">
            <Link href="/" className="hover:underline" style={{ color: primaryColor }}>Home</Link>
            <span className="mx-2">/</span>
            <span className="text-[#333] font-bold">Archives</span>
        </nav>

        <h1 className="text-2xl font-serif font-bold text-[#333] mb-8 border-b-2 border-slate-200 pb-4">
            All Issues
        </h1>

         {issues.length === 0 ? (
            <div className="p-12 bg-slate-50 border border-slate-200 text-center text-slate-500 rounded-sm">
               <p className="text-lg mb-2">No Issues Published Yet</p>
               <p className="text-sm">Check back later for published content.</p>
            </div>
         ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
               {issues.map(issue => (
                  <div key={issue.id} className="flex flex-col group">
                      <Link href={`/issue/${issue.id}`} className="block mb-3">
                        <div className="w-full aspect-[3/4] bg-slate-100 border-2 border-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold mb-2 group-hover:border-current transition-colors rounded-sm overflow-hidden shadow-sm" style={{ borderColor: 'var(--hover-color, #ddd)', '--hover-color': primaryColor } as React.CSSProperties}>
                             {issue.coverImage ? (
                                 <Image 
                                   src={issue.coverImage} 
                                   alt={`Vol ${issue.volume?.number} No ${issue.number}`}
                                   width={200}
                                   height={267}
                                   className="w-full h-full object-cover" 
                                 />
                             ) : (
                                 <div className="text-center p-4">
                                     <div className="text-[10px] uppercase mb-1 text-slate-400">Volume {issue.volume?.number || '—'}</div>
                                     <div className="text-2xl font-bold mb-1" style={{ color: primaryColor }}>No {issue.number}</div>
                                     <div className="text-xs text-slate-500">{issue.year}</div>
                                 </div>
                             )}
                        </div>
                      </Link>
                      
                      <Link href={`/issue/${issue.id}`} className="font-bold text-sm hover:underline mb-1 line-clamp-2" style={{ color: primaryColor }}>
                          {issue.title || `Vol. ${issue.volume?.number || '—'} No. ${issue.number} (${issue.year})`}
                      </Link>
                      
                      <div className="text-xs text-slate-500">
                          {issue._count.articles} article{issue._count.articles !== 1 ? 's' : ''}
                      </div>
                  </div>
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
