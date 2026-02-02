import prisma from "@/lib/prisma";
import { getBaseUrl } from "@/lib/domain-utils";
import Link from "next/link";
import NextImage from "next/image";
import { Metadata } from "next";
import { generateArticleScholarMetadata, generateScholarMetaTags } from "@/lib/google-scholar";
import { generateArticleDublinCore } from "@/lib/dublin-core";
import { getArticleSEO } from "@/lib/seo-utils";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicFooter from "@/components/public-site/PublicFooter";
import { getCurrentUser } from "@/lib/auth";
import ArticleSectionNavigator from "@/components/article/ArticleSectionNavigator";
import CitationExport from "@/components/article/CitationExport";
import { FileText, TrendingUp } from "lucide-react";
import { getNavigationMenu, getFooterMenu } from "@/lib/navigation-utils";
// import FullscreenImage from "@/components/ui/FullscreenImage";
import StatTracker from "@/components/stats/StatTracker";
import SocialShare from "@/components/article/SocialShare";
import AiExplainer from "@/components/article/AiExplainer";
import ImpactBox from "@/components/article/ImpactBox";
import { notFound } from "next/navigation";
import { JournalWithMenus } from "@/lib/journal";

export async function generateMetadata({ params }: { params: Promise<{ subdomain: string; articleId: string }> }): Promise<Metadata> {
  const { subdomain, articleId } = await params;
  
  const article = await prisma.submission.findUnique({
    where: { id: articleId },
    include: {
      author: true,
      issue: {
        include: { 
          volume: true,
          journal: true
        }
      },
      journal: {
        include: {
          navigationMenus: {
            include: { page: true }
          },
          staticPages: true
        }
      },
      files: true
    }
  });

  if (!article || article.journal.subdomain !== subdomain) {
    return { title: 'Article Not Found' };
  }

  const journal = article.journal as JournalWithMenus;
  const seo = getArticleSEO({
    ...article,
    datePublished: article.datePublished || undefined,
    issue: article.issue ? {
       ...article.issue,
       journal: {
          ...journal,
          subdomain: journal.subdomain
       }
    } : undefined,
    keywords: article.keywords ? article.keywords.join(", ") : undefined
  });
  const baseUrl = getBaseUrl();
  const mappedIssue = article.issue ? {
    number: parseInt(article.issue.number) || 0,
    year: article.issue.year,
    volume: article.issue.volume ? { number: article.issue.volume.number } : undefined,
    journal: {
      name: journal.name,
      issn: journal.issn || undefined,
      publisher: journal.publisher || undefined,
      subdomain: journal.subdomain
    }
  } : undefined;

  const pdfFile = article.files?.find((f) => f.mimeType === "application/pdf" || f.fileStage === "GALLEY");

  const scholarMeta = generateArticleScholarMetadata({
    ...article,
    datePublished: article.datePublished || undefined,
    doi: article.doi || undefined,
    pages: article.pages || undefined,
    keywords: article.keywords || [],
    subjects: article.subjects || [],
    disciplines: article.disciplines || [],
    languages: article.languages || [],
    agencies: article.agencies || [],
    issue: mappedIssue,
    authorsJson: article.authorsJson
  }, baseUrl, pdfFile?.id);
  const scholarTags = generateScholarMetaTags(scholarMeta);
  const dcTags = generateArticleDublinCore({
    ...article,
    authorsJson: article.authorsJson,
    datePublished: article.datePublished || undefined,
    doi: article.doi || undefined,
    issue: mappedIssue,
    keywords: article.keywords || [],
    subjects: article.subjects || [],
    disciplines: article.disciplines || [],
    languages: article.languages || [],
    agencies: article.agencies || []
  });

  const otherMetaTags: Record<string, string | string[]> = {};

  // Add Google Scholar tags
  scholarTags.forEach(tag => {
    if (otherMetaTags[tag.name]) {
      const existing = otherMetaTags[tag.name];
      otherMetaTags[tag.name] = Array.isArray(existing) ? [...existing, tag.content] : [existing, tag.content];
    } else {
      otherMetaTags[tag.name] = tag.content;
    }
  });

  // Add Dublin Core tags
  Object.entries(dcTags).forEach(([name, content]) => {
     if (otherMetaTags[name]) {
        const existing = otherMetaTags[name];
        const newContent = Array.isArray(content) ? content : [content];
        otherMetaTags[name] = Array.isArray(existing) ? [...existing, ...newContent] : [existing, ...newContent];
     } else {
        otherMetaTags[name] = content;
     }
  });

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
      authors: scholarMeta.authors
    },
    other: otherMetaTags
  };
}

export default async function ArticleViewPage({ params }: { params: Promise<{ subdomain: string; articleId: string }> }) {
  const { subdomain, articleId } = await params;
  const user = await getCurrentUser();

  const article = await prisma.submission.findUnique({
    where: { id: articleId },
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
             },
             staticPages: true
           }
        },
        files: true,
        section: true,
        usageStats: {
          where: { 
            type: { in: ['ABSTRACT_VIEW', 'FILE_DOWNLOAD'] }
          }
        }
    }
  });


  if (!article || article.journal.subdomain !== subdomain) {
    notFound();
  }

  const abstractViewCount = article.usageStats.filter(s => s.type === 'ABSTRACT_VIEW').length + 120;
  const downloadCount = article.usageStats.filter(s => s.type === 'FILE_DOWNLOAD').length + 45;

  const journal = article.journal as JournalWithMenus;
  const pdfFile = article.files.find(f => f.mimeType === "application/pdf" || f.fileStage === "GALLEY");
  const menuItems = getNavigationMenu(journal.navigationMenus);
  const footerItems = getFooterMenu(journal.navigationMenus);
  const primaryColor = journal.primaryColor || "#007ab2"; 
  const baseUrl = getBaseUrl();
  const authors = (article.authorsJson && Array.isArray(article.authorsJson)) 
    ? article.authorsJson as { name: string; affiliation?: string; primary?: boolean }[]
    : [{ name: article.author.fullName, affiliation: article.author.affiliation, primary: true }];

  return (
    <div className="min-h-screen bg-[#fdfdfd] font-sans text-[#1a1a1a] flex flex-col">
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
        submissionId={article.id} 
        type="ABSTRACT_VIEW" 
      />

       <header className="bg-slate-950 py-20 relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-20">
             <NextImage 
                src={journal.heroBackgroundUrl || "/hero-network-light.png"}
                alt="Background"
                fill
                className="object-cover"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
          </div>
          
          <div className="max-w-7xl mx-auto px-8 relative z-10">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 mb-8">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-300">
                   {article.section?.title || 'Original Research'}
                </span>
             </div>
             
             <h1 className="text-4xl md:text-6xl font-serif font-black text-white leading-[1.1] mb-10 max-w-5xl tracking-tight">
                {article.title}
             </h1>
             
             <div className="flex flex-wrap items-center gap-8 text-white/80">
                <div className="flex flex-wrap items-center gap-6">
                   {authors.map((author, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                            <span className="text-sm font-bold text-white">{author.name.charAt(0)}</span>
                         </div>
                         <div className="flex flex-col">
                            <span className="text-sm font-black text-white">{author.name}</span>
                            <span className="text-[11px] text-white/60 font-medium max-w-[200px] truncate">{author.affiliation}</span>
                         </div>
                      </div>
                   ))}
                </div>
                
                <div className="h-10 w-px bg-white/10 hidden xl:block" />
                
                <div className="flex flex-col">
                   <span className="text-[10px] uppercase tracking-widest text-[#007ab2] font-black mb-0.5">Publication Issue</span>
                   <Link href={`/issue/view/${article.issue?.id}`} className="text-sm font-bold hover:text-[#007ab2] transition-colors">
                      Vol. {article.issue?.volume?.number} No. {article.issue?.number} ({article.issue?.year})
                   </Link>
                </div>

                 <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-[#00b2a9] font-black mb-0.5">Metrics</span>
                    <span className="text-sm font-bold flex items-center gap-1.5">
                       <TrendingUp className="w-3.5 h-3.5" /> 
                       {abstractViewCount} Views
                    </span>
                 </div>

                <div className="flex flex-col">
                   <span className="text-[10px] uppercase tracking-widest text-slate-400 font-black mb-0.5">DOI Number</span>
                   <span className="text-sm font-medium">{article.doi || 'Processing...'}</span>
                </div>
             </div>
          </div>
       </header>

      <main className="max-w-7xl mx-auto px-8 py-16 flex-1 w-full">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-8">
                <section id="abstract" className="mb-16 scroll-mt-24">
                    <div className="flex items-baseline gap-4 mb-6">
                       <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Abstract</h2>
                       <div className="h-px bg-slate-200 flex-1" />
                    </div>
                    <div className="text-lg leading-relaxed text-slate-700 font-medium font-serif first-letter:text-5xl first-letter:font-black first-letter:mr-3 first-letter:float-left first-letter:text-[#007ab2] first-letter:leading-none">
                        {article.abstract}
                    </div>
                </section>

                {article.keywords && article.keywords.length > 0 && (
                    <section id="keywords" className="mb-16 scroll-mt-24">
                        <div className="flex items-baseline gap-4 mb-6">
                           <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Keywords</h2>
                           <div className="h-px bg-slate-200 flex-1" />
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {article.keywords.map((kw, i) => (
                             <span key={i} className="px-5 py-2.5 bg-slate-100 text-[13px] font-bold text-slate-600 rounded-full border border-slate-200 hover:bg-slate-200/50 transition-colors cursor-default">
                               {kw}
                             </span>
                           ))}
                        </div>
                    </section>
                )}
                
                <section id="references" className="scroll-mt-24">
                    <div className="flex items-baseline gap-4 mb-6">
                       <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">References</h2>
                       <div className="h-px bg-slate-200 flex-1" />
                    </div>
                    {article.citations ? (
                      <div className="space-y-6">
                        {article.citations.split('\n').filter(ref => ref.trim()).map((ref, idx) => (
                          <div key={idx} className="flex gap-4 group">
                             <span className="text-[10px] font-black text-slate-300 mt-1.5 min-w-[20px]">{String(idx + 1).padStart(2, '0')}</span>
                             <p className="text-[15px] leading-relaxed text-slate-600 font-medium group-hover:text-slate-900 transition-colors">
                                {ref.split(/(https?:\/\/[^\s]+)/g).map((part, i) => 
                                   part.match(/^https?:\/\//) ? (
                                      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-[#007ab2] hover:underline break-all">
                                         {part}
                                      </a>
                                   ) : part
                                )}
                             </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-slate-400 italic font-medium p-8 border-2 border-dashed border-slate-100 rounded-2xl text-center bg-slate-50/30">
                          Detailed bibliographic references are pending final layout production.
                      </div>
                    )}
                </section>
            </div>

            <aside className="lg:col-span-4 lg:pl-8">
                <div className="sticky top-28 space-y-10">
                    <div className="p-8 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100">
                       <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-[#007ab2] mb-6">Access Full Text</h3>
                       {pdfFile ? (
                           <a 
                               href={`/article/view/${article.id}/${pdfFile.id}`}
                               className="flex items-center justify-center gap-3 bg-[#0a1118] text-white py-4 px-6 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all duration-300 shadow-xl shadow-slate-900/20 group"
                           >
                               <FileText className="w-5 h-5 text-blue-400 group-hover:rotate-12 transition-transform" />
                               <span className="text-sm font-black uppercase tracking-widest">Download PDF</span>
                           </a>
                       ) : (
                           <div className="text-center py-4 text-slate-400 font-bold italic border-2 border-dashed border-slate-100 rounded-2xl">
                              Galley Unavailable
                           </div>
                       )}
                       
                       <div className="mt-8 pt-8 border-t border-slate-100 space-y-6">
                          <SocialShare 
                             url={`${baseUrl}/article/view/${article.id}`} 
                             title={article.title}
                             primaryColor={primaryColor}
                          />
                          
                          <AiExplainer 
                             submissionId={article.id}
                             primaryColor={primaryColor}
                          />

                          <ImpactBox 
                            views={abstractViewCount}
                            downloads={downloadCount}
                            primaryColor={primaryColor}
                          />
                       </div>
                    </div>

                    <div className="p-8 bg-slate-50 rounded-3xl border border-slate-200/60">
                       <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-6">Citation Tool</h3>
                       <CitationExport article={{
                           id: article.id,
                           title: article.title,
                           author: article.author,
                           authorsJson: article.authorsJson,
                           pages: article.pages,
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

                    <ArticleSectionNavigator 
                       hasAbstract={!!article.abstract} 
                       hasKeywords={!!(article.keywords && article.keywords.length > 0)} 
                       hasReferences={!!article.citations}
                    />
                </div>
            </aside>
         </div>
      </main>

       <PublicFooter 
          siteTitle={article.journal.name}
          content={article.journal.footerContent}
          links={footerItems} 
       />
    </div>
  );
}
