// ... imports
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import { Metadata } from "next";
import { generateArticleScholarMetadata, generateScholarMetaTags } from "@/lib/google-scholar";
import { generateArticleDublinCore } from "@/lib/dublin-core";
import { getArticleSEO } from "@/lib/seo-utils";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { getCurrentUser } from "@/lib/auth";
import ArticleSectionNavigator from "@/components/article/ArticleSectionNavigator";
import CitationExport from "@/components/article/CitationExport";
import { FileText } from "lucide-react";

// ... generateMetadata function (keep as is) ...
export async function generateMetadata({ params }: { params: Promise<{ subdomain: string; id: string }> }): Promise<Metadata> {
  const { subdomain, id } = await params;
  
  const article = await prisma.submission.findUnique({
    where: { id },
    include: {
      author: true,
      issue: {
        include: { 
          volume: true,
          journal: true
        }
      },
      journal: true
    }
  });

  if (!article || article.journal.subdomain !== subdomain) {
    return {
      title: 'Article Not Found'
    };
  }

  const seo = getArticleSEO({
    ...article,
    datePublished: article.datePublished || undefined,
    issue: article.issue ? {
       ...article.issue,
       journal: {
          ...article.journal,
          subdomain: article.journal.subdomain
       }
    } : undefined,
    keywords: article.keywords ? article.keywords.join(", ") : undefined
  });
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const mappedIssue = article.issue ? {
    number: parseInt(article.issue.number) || 0,
    year: article.issue.year,
    volume: article.issue.volume ? { number: article.issue.volume.number } : undefined,
    journal: {
      name: article.journal.name,
      issn: article.journal.issn || undefined,
      publisher: article.journal.publisher || undefined,
      subdomain: article.journal.subdomain
    }
  } : undefined;

  const scholarMeta = generateArticleScholarMetadata({
    ...article,
    datePublished: article.datePublished || undefined,
    doi: article.doi || undefined,
    issue: mappedIssue
  }, baseUrl);
  const scholarTags = generateScholarMetaTags(scholarMeta);
  const dcTags = generateArticleDublinCore({
    ...article,
    datePublished: article.datePublished || undefined,
    doi: article.doi || undefined,
    issue: mappedIssue,
    keywords: article.keywords?.join(", ") || undefined
  });

  const otherMetaTags = [
    ...scholarTags.map(tag => ({ name: tag.name, content: tag.content })),
    ...Object.entries(dcTags).map(([name, content]) => ({ name, content }))
  ];

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    authors: seo.author ? [{ name: seo.author }] : undefined,
    alternates: {
      canonical: `${baseUrl}${seo.canonical}`
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'article',
      publishedTime: article.datePublished?.toISOString(),
      authors: [article.author.fullName]
    },
    other: otherMetaTags.reduce((acc, tag) => {
      acc[tag.name] = tag.content;
      return acc;
    }, {} as Record<string, string>)
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ subdomain: string; id: string }> }) {
  const { subdomain, id } = await params;
  const user = await getCurrentUser();

  const article = await prisma.submission.findUnique({
    where: { id },
    include: {
        author: true,
        issue: {
            include: { volume: true }
        },
        journal: {
           include: {
             navigationMenus: {
                orderBy: { order: 'asc' },
                include: { page: true }
             }
           }
        },
        files: true,
        section: true
    }
  });

  if (!article || article.journal.subdomain !== subdomain) {
    notFound();
  }

  const pdfFile = article.files.find(f => f.mimeType === "application/pdf" || f.fileStage === "GALLEY");

  // Prepare Menu Items
  const menuItems = article.journal.navigationMenus.length > 0
    ? article.journal.navigationMenus.map(item => ({
        label: item.label,
        url: item.url || (item.pageId ? `/page/${item.page?.path}` : '#')
      }))
    : [
        { label: "Current", url: "/" },
        { label: "Archives", url: "/issue/archive" },
        { label: "Announcements", url: "/announcements" },
        { label: "About", url: "/about" },
    ];

  // Fallback color - hardcoded for now until Prisma schema update propagates
  const primaryColor = "#007ab2"; 

  return (
    <div className="min-h-screen bg-white font-sans text-[#333] flex flex-col">
      <PublicNavbar 
        title={article.journal.name}
        logoUrl={article.journal.logoUrl}
        primaryColor={primaryColor}
        menuItems={menuItems}
        user={user}
        dashboardUrl="/dashboard"
      />

       <PublicHero
          title={article.journal.name}
          description={article.journal.description || `Welcome to ${article.journal.name}`}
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
            {article.issue && (
              <>
                <Link href={`/issue/${article.issue.id}`} className="hover:underline" style={{ color: primaryColor }}>
                    Vol. {article.issue.volume?.number} No. {article.issue.number} ({article.issue.year})
                </Link>
                <span className="mx-2">/</span>
              </>
            )}
            <span className="text-[#333] font-bold">{article.section?.title || 'Articles'}</span>
         </nav>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Main Content - Left Column */}
            <div className="lg:col-span-8 space-y-8">
                <header>
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#333] leading-tight mb-4">
                        {article.title}
                    </h1>
                    
                    <div id="authors" className="flex flex-col gap-2 mb-6 scroll-mt-24">
                        <div className="font-semibold text-lg hover:underline cursor-pointer" style={{ color: primaryColor }}>
                            {article.author.fullName}
                        </div>
                        {/* Affiliation placeholder if we had it */}
                        <div className="text-sm text-[#666] italic">
                           Affiliation information
                        </div>
                    </div>

                    {article.doi && (
                        <div className="text-sm text-[#666] bg-slate-50 inline-block px-3 py-1.5 rounded-sm border border-slate-200">
                           <span className="font-bold">DOI:</span> <a href={`https://doi.org/${article.doi}`} className="hover:underline" style={{ color: primaryColor }} target="_blank" rel="noopener noreferrer">https://doi.org/{article.doi}</a>
                        </div>
                    )}
                </header>

                <section id="abstract" className="scroll-mt-24">
                    <h2 className="text-lg font-bold text-[#333] mb-3 border-b border-slate-200 pb-2">Abstract</h2>
                    <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-sm">
                        {article.abstract}
                    </div>
                </section>

                {article.keywords && article.keywords.length > 0 && (
                    <section id="keywords" className="scroll-mt-24">
                        <h2 className="text-lg font-bold text-[#333] mb-3 border-b border-slate-200 pb-2">Keywords</h2>
                        <div className="flex flex-wrap gap-2 text-sm text-[#666]">
                           {article.keywords.map((kw, i) => (
                             <span key={i} className="bg-slate-50 px-2 py-1 border border-slate-100 rounded-sm">
                               {kw}
                             </span>
                           ))}
                        </div>
                    </section>
                )}
                
                {/* References placeholder - often separated */}
                <section>
                    <h2 className="text-lg font-bold text-[#333] mb-3 border-b border-slate-200 pb-2">References</h2>
                    <div className="text-sm text-slate-600 italic">
                        References not provided.
                    </div>
                </section>
            </div>

            {/* Sidebar - Right Column */}
            <aside className="lg:col-span-4 space-y-8 relative">
                {/* Section Navigator (Sticky) */}
                <div className="hidden lg:block sticky top-24">
                     <ArticleSectionNavigator 
                        hasAbstract={!!article.abstract} 
                        hasKeywords={!!(article.keywords && article.keywords.length > 0)} 
                     />
                
                    <div className="space-y-6 mt-8">
                        {/* PDF Download Block */}
                        <div className="bg-[#f8f8f8] border border-[#ddd] p-6 rounded-sm">
                        <h3 className="font-bold text-[#333] mb-4 uppercase text-xs tracking-wider border-b border-[#ddd] pb-2">Full Text</h3>
                        {pdfFile ? (
                            <a 
                                href={`/article/view/${article.id}/${pdfFile.id}`}
                                className="flex items-center justify-center gap-2 text-white font-bold py-2 px-4 rounded-sm hover:opacity-90 transition-opacity w-full uppercase text-xs tracking-widest"
                                style={{ backgroundColor: primaryColor }}
                            >
                                <FileText className="w-4 h-4" /> PDF
                            </a>
                        ) : (
                            <div className="text-sm text-[#666] italic text-center">Not available</div>
                        )}
                        </div>

                        {/* Article Details */}
                        <div className="bg-[#f8f8f8] border border-[#ddd] p-6 rounded-sm text-sm">
                            <h3 className="font-bold text-[#333] mb-4 uppercase text-xs tracking-wider border-b border-[#ddd] pb-2">Article Details</h3>
                            
                            {article.issue && (
                            <div className="mb-4">
                                <div className="font-bold text-[#666] text-xs uppercase mb-1">Issue</div>
                                <Link href={`/issue/${article.issue.id}`} className="hover:underline font-medium" style={{ color: primaryColor }}>
                                    Vol. {article.issue.volume?.number} No. {article.issue.number} ({article.issue.year})
                                </Link>
                            </div>
                            )}
                            
                            {article.section && (
                            <div className="mb-4">
                                <div className="font-bold text-[#666] text-xs uppercase mb-1">Section</div>
                                <div className="text-[#333]">{article.section.title}</div>
                            </div>
                            )}

                            {article.datePublished && (
                            <div>
                                <div className="font-bold text-[#666] text-xs uppercase mb-1">Published</div>
                                <div className="text-[#333]">{format(new Date(article.datePublished), "MMM d, yyyy")}</div>
                            </div>
                            )}
                        </div>

                        {/* How to Cite */}
                        <CitationExport article={{
                            id: article.id,
                            title: article.title,
                            author: article.author,
                            journal: {
                                name: article.journal.name,
                                issn: article.journal.issn,
                                publisher: article.journal.publisher
                            },
                            issue: article.issue ? { number: article.issue.number, volume: article.issue.volume || undefined } : null,
                            doi: article.doi || null,
                            datePublished: article.datePublished || new Date()
                        }} />
                    </div>
                </div>
            </aside>
         </div>
      </main>

       <PublicFooter 
          siteTitle={article.journal.name}
          content={article.journal.footerContent}
          links={[
              { label: "About", url: "/about" },
              { label: "Contact", url: "/contact" }
          ]} 
       />
    </div>
  );
}
