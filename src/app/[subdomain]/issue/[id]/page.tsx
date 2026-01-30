import prisma from "@/lib/prisma";
import { getJournalBySubdomain } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { FileText } from "lucide-react";
import { Metadata } from "next";
import Image from "next/image";

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ subdomain: string; id: string }> 
}): Promise<Metadata> {
  const { subdomain, id } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  
  if (!journal) {
    return { title: 'Journal Not Found' };
  }

  const issue = await prisma.issue.findUnique({
    where: { id },
    include: { volume: true }
  });

  if (!issue || issue.journalId !== journal.id) {
    return { title: 'Issue Not Found' };
  }

  const title = issue.title || `Vol. ${issue.volume?.number || '—'} No. ${issue.number} (${issue.year})`;

  return {
    title: `${title} | ${journal.name}`,
    description: `Browse articles from ${journal.name} - ${title}`,
    openGraph: {
      title: `${title} | ${journal.name}`,
      description: `Browse articles from ${journal.name} - ${title}`,
      type: 'website',
      images: issue.coverImage ? [{ url: issue.coverImage }] : []
    }
  };
}

export default async function PublicIssueView({ 
  params 
}: { 
  params: Promise<{ subdomain: string; id: string }> 
}) {
  const { subdomain, id } = await params;
  const journal = await getJournalBySubdomain(subdomain);
  const user = await getCurrentUser();
  
  if (!journal) notFound();

  const issue = await prisma.issue.findUnique({
    where: { id },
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

  if (!issue || issue.journalId !== journal.id) notFound();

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
        title={issue.title || `Vol. ${issue.volume?.number || '—'} No. ${issue.number} (${issue.year})`}
        description={issue.datePublished ? `Published: ${new Date(issue.datePublished).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}` : 'Issue Details'}
        show={true}
        primaryColor={primaryColor}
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
          {/* Left Sidebar - Issue Cover */}
          <aside className="space-y-6">
            {/* Cover Image */}
            <div className="w-full aspect-[3/4] bg-slate-100 border-2 border-slate-200 flex items-center justify-center rounded-sm overflow-hidden shadow-md">
              {issue.coverImage ? (
                <Image 
                  src={issue.coverImage} 
                  alt={`Vol ${issue.volume?.number} No ${issue.number}`}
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

            {/* Issue Info */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm text-sm">
              <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wide mb-3 border-b border-slate-200 pb-2">Issue Information</h3>
              
              <div className="space-y-2">
                <div>
                  <div className="text-xs text-slate-500 uppercase mb-1">Volume</div>
                  <div className="font-semibold">{issue.volume?.number || '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase mb-1">Issue</div>
                  <div className="font-semibold">{issue.number}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase mb-1">Year</div>
                  <div className="font-semibold">{issue.year}</div>
                </div>
                {issue.datePublished && (
                  <div>
                    <div className="text-xs text-slate-500 uppercase mb-1">Published</div>
                    <div className="font-semibold">{new Date(issue.datePublished).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-slate-500 uppercase mb-1">Articles</div>
                  <div className="font-semibold">{issue.articles.length}</div>
                </div>
              </div>
            </div>

            {/* Download Full Issue (if available) */}
            {/* <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm">
              <button className="w-full flex items-center justify-center gap-2 text-white font-bold py-2 px-4 rounded-sm hover:opacity-90 transition-opacity text-sm" style={{ backgroundColor: primaryColor }}>
                <Download className="w-4 h-4" />
                Download Full Issue
              </button>
            </div> */}
          </aside>

          {/* Right Content - Articles */}
          <div>
            {/* Issue Header */}
            <header className="mb-8 pb-6 border-b-2 border-slate-200">
               <h1 className="text-3xl font-serif font-bold text-[#333] mb-2">
                  {issue.title || `Vol. ${issue.volume?.number || '—'} No. ${issue.number} (${issue.year})`}
               </h1>
               {issue.title && (
                 <p className="text-slate-600 text-sm">Vol. {issue.volume?.number || '—'} No. {issue.number} ({issue.year})</p>
               )}
            </header>

            {/* Articles Table of Contents */}
            <section>
                <h2 className="text-xl font-bold mb-6 pb-2 border-b border-slate-200" style={{ color: primaryColor }}>
                    Table of Contents
                </h2>
                
                <div className="space-y-8">
                   {issue.articles.length === 0 ? (
                      <div className="p-8 bg-slate-50 border border-slate-200 text-center text-slate-500 rounded-sm">
                        <p className="text-sm italic">No articles published in this issue yet.</p>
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
                                <Link href={`/article/${article.id}`} className="text-[#333] hover:underline">
                                    {article.title}
                                </Link>
                            </h3>
                            
                            <div className="text-sm text-slate-600 mb-3">
                                {article.author.fullName}
                            </div>

                            {article.abstract && (
                              <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3">
                                {article.abstract}
                              </p>
                            )}
                            
                            <div className="flex gap-3 text-xs font-bold">
                                <Link 
                                  href={`/article/${article.id}`}
                                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-sm hover:bg-slate-200 transition-colors uppercase tracking-wide"
                                >
                                  Abstract
                                </Link>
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
        links={[
            { label: "About", url: "/about" },
            { label: "Contact", url: "/contact" }
        ]} 
      />
    </div>
  );
}
