import prisma from "@/lib/prisma";
import { getJournalBySubdomain, JournalWithMenus } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { getNavigationMenu, getFooterMenu } from "@/lib/navigation-utils";
import StatTracker from "@/components/stats/StatTracker";
import { FileText } from "lucide-react";

export default async function CurrentIssuePage({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain) as JournalWithMenus;
  const user = await getCurrentUser();
  
  if (!journal) notFound();

  // Fetch the Current Issue
  const issue = await prisma.issue.findFirst({
    where: { 
      journalId: journal.id,
      isCurrent: true 
    },
    include: {
        volume: true,
        articles: {
          where: { status: "PUBLISHED" },
          include: { 
            author: true, 
            files: true,
            section: true
          },
          orderBy: { dateSubmitted: 'asc' }
        }
    }
  });

  // If no "Current" issue defined yet, find the latest published one
  if (!issue) {
    const latest = await prisma.issue.findFirst({
        where: { journalId: journal.id, isPublished: true },
        orderBy: { datePublished: 'desc' }
    });
    if (latest) {
        // Redirect to that issue specifically or handle as "Current"
        // Let's redirect to its view page to utilize that layout
        return redirect(`/issue/view/${latest.id}`);
    }
  }

  // If literally no issues published:
  if (!issue) {
    // Render an empty state using standard layout
    const primaryColor = journal.primaryColor || "#007ab2";
    const menuItems = getNavigationMenu(journal.navigationMenus);
    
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
            title="Current Issue"
            description="No current issue available."
            show={true}
            primaryColor={primaryColor}
            heroBackgroundUrl={journal.heroBackgroundUrl}
          />
          <main className="max-w-[1200px] mx-auto px-4 py-8 flex-1 w-full text-center text-slate-500">
             No issued have been published for this journal yet.
          </main>
           <PublicFooter 
                siteTitle={journal.name}
                content={journal.footerContent}
                links={[{ label: "Contact", url: "/contact" }]} 
           />
        </div>
    );
  }

  // Prepare standard view for Found Issue
  const primaryColor = journal.primaryColor || "#007ab2";
  const menuItems = getNavigationMenu(journal.navigationMenus);
  const footerItems = getFooterMenu(journal.navigationMenus);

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
        type="ISSUE_VIEW" 
      />

      <PublicHero
        title={issue.title || `Vol. ${issue.volume?.number || '—'} No. ${issue.number}`}
        description={issue.datePublished ? `Published: ${new Date(issue.datePublished).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}` : `Published: ${issue.year}`}
        show={true}
        primaryColor={primaryColor}
        heroBackgroundUrl={journal.heroBackgroundUrl}
      />

      <main className="max-w-[1200px] mx-auto px-4 py-8 flex-1 w-full">
        {/* Breadcrumb */}
        <nav className="text-sm text-[#666] mb-8">
            <Link href="/" className="hover:underline" style={{ color: primaryColor }}>Home</Link>
            <span className="mx-2">/</span>
            <Link href="/issue/archive" className="hover:underline" style={{ color: primaryColor }}>Archives</Link>
            <span className="mx-2">/</span>
            <span className="text-[#333] font-bold">
                Vol. {issue.volume?.number || '—'} No. {issue.number} ({issue.year})
            </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10">
          {/* Issue Sidebar: Cover & Info */}
          <aside className="space-y-6">
            <div className="w-full aspect-[3/4] bg-slate-100 border-2 border-slate-200 flex items-center justify-center rounded-sm overflow-hidden shadow-md">
              {issue.coverImage ? (
                <Image 
                  src={issue.coverImage} 
                  alt={`Vol ${issue.volume?.number || '—'} No ${issue.number}`}
                  width={280}
                  height={373}
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="text-center p-6">
                  <div className="text-xs uppercase mb-2 text-slate-400">Volume {issue.volume?.number || '—'}</div>
                  <div className="text-4xl font-bold mb-2" style={{ color: primaryColor }}>No {issue.number}</div>
                  <div className="text-sm text-slate-500">{issue.year}</div>
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm text-sm">
              <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wide mb-3 border-b border-slate-200 pb-2">Issue Information</h3>
              <div className="space-y-2">
                <div>
                   <div className="text-xs text-slate-500 uppercase mb-1">Published</div>
                   <div className="font-semibold">{issue.datePublished ? new Date(issue.datePublished).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</div>
                </div>
              </div>
            </div>
          </aside>

          {/* Issue Content: Table of Contents */}
          <div>
            <header className="mb-0 pb-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Current Issue</h2>
               <h1 className="text-3xl font-serif font-bold text-[#333]">
                  {issue.title || `Vol. ${issue.volume?.number || '—'} No. ${issue.number} (${issue.year})`}
               </h1>
            </header>

            <section>
                <div className="space-y-8 mt-6 border-t border-slate-200 pt-8">
                   {issue.articles.length === 0 ? (
                      <div className="p-8 bg-slate-50 border border-slate-200 text-center text-slate-500 rounded-sm">
                        <p className="text-sm italic">No articles published in this issue.</p>
                      </div>
                   ) : (
                      issue.articles.map(article => {
                        const pdf = article.files.find(f => f.mimeType === "application/pdf" || f.fileStage === "GALLEY");
                        return (
                         <article key={article.id} className="border-b border-slate-100 pb-6 last:border-0">
                            {article.section && (
                              <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>
                                {article.section.title}
                              </div>
                            )}
                            
                            <h3 className="text-lg font-serif font-bold leading-tight mb-2">
                                <Link href={`/article/view/${article.id}`} className="text-[#333] hover:underline">
                                    {article.title}
                                </Link>
                            </h3>
                            
                            <div className="text-sm text-slate-600 mb-3">
                                {article.author.fullName}
                            </div>
                            
                            <div className="flex gap-3 text-xs font-bold">
                                {pdf && (
                                  <a 
                                    href={`/article/view/${article.id}/${pdf.id}`}
                                    className="px-4 py-2 text-white rounded-sm hover:opacity-90 transition-opacity uppercase tracking-wide flex items-center gap-2"
                                    style={{ backgroundColor: primaryColor }}
                                  >
                                    <FileText className="w-3.5 h-3.5" /> PDF
                                  </a>
                                )}
                            </div>
                         </article>
                        );
                      })
                   )}
                </div>
            </section>
          </div>
        </div>
      </main>

      <PublicFooter 
        siteTitle={journal.name}
        content={journal.footerContent}
        links={footerItems} 
      />
    </div>
  );
}
