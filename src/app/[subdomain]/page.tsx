import { notFound } from "next/navigation";
import { getJournalBySubdomain, JournalWithMenus } from "@/lib/journal";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { BookOpen, PenTool, Library, Globe, FileText, ChevronRight } from "lucide-react";
import { Metadata } from "next";
import { getJournalHomeSEO } from "@/lib/seo-utils";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import { getCurrentUser } from "@/lib/auth";
import { getNavigationMenu, getFooterMenu } from "@/lib/navigation-utils";
import StatTracker from "@/components/stats/StatTracker";
import { getStaticPages } from "@/app/actions/static-page-actions";
import { getSiteSettings } from "@/app/actions/site-settings-actions";
import { StaticPage } from "@prisma/client";

export async function generateMetadata({ params }: { params: Promise<{ subdomain: string }> }): Promise<Metadata> {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain) as JournalWithMenus;

  if (!journal) {
    // Try to find a static page with this slug (subdomain param acts as slug)
    const sitePages = await getStaticPages();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const page = sitePages?.find((p: any) => p.path === subdomain) as StaticPage | undefined;
    
    if (page) {
       const settings = await getSiteSettings();
       const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
       const url = `${baseUrl}/${subdomain}`;
    
       return {
        title: `${page.title} | ${settings.siteTitle}`,
        description: page.metaDescription || `Read about ${page.title} on ${settings.siteTitle}.`,
        keywords: page.keywords || undefined,
        robots: page.isNoIndex ? 'noindex, nofollow' : 'index, follow',
        alternates: {
          canonical: url,
        },
        openGraph: {
          title: page.title,
          description: page.metaDescription || settings.siteDescription || '',
          url: url,
          siteName: settings.siteTitle,
          type: 'website',
        },
        twitter: {
          card: 'summary',
          title: page.title,
          description: page.metaDescription || settings.siteDescription || '',
        },
      };
    }

    return { title: 'Not Found' };
  }

  const seo = getJournalHomeSEO({
    ...journal,
    description: journal.description || undefined,
    issn: journal.issn || undefined
  });
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: `${baseUrl}${seo.canonical}`
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description
    }
  };
}

export default async function JournalHomePage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain) as JournalWithMenus;
  const user = await getCurrentUser();

  if (!journal) {
    // Attempt to handle as Site Static Page
    const [sitePages, settings] = await Promise.all([
        getStaticPages(),
        getSiteSettings()
    ]);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const page = sitePages?.find((p: any) => p.path === subdomain) as StaticPage | undefined;

    if (!page) {
        notFound();
    }

    const primaryColor = settings.primaryColor || "#007ab2";

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
          <PublicNavbar 
            title={settings.siteTitle} 
            primaryColor={primaryColor}
            menuItems={settings.navigationItems} 
            user={user}
            dashboardUrl="/site-admin"
          />
    
          {/* Custom Hero logic */}
          {page.showHeaderImage && page.headerImage ? (
            <div 
              className="relative overflow-hidden py-20 bg-slate-900"
              style={{
                backgroundImage: `url(${page.headerImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]" />
              
              <div className="max-w-7xl mx-auto px-6 relative z-10">
                <h1 className="text-4xl font-serif font-bold tracking-tight mb-4 text-white">
                  {page.title}
                </h1>
                <div className="h-1.5 w-20 bg-sky-400" />
                
                <nav className="flex items-center gap-2 mt-6 text-xs font-bold uppercase tracking-wide">
                   <Link href="/" className="text-slate-300 hover:text-white">Home</Link>
                   <span className="text-slate-500">/</span>
                   <span className="text-sky-300">{page.title}</span>
                </nav>
              </div>
            </div>
          ) : (
            <PublicHero
              title={page.title}
              description={page.metaDescription || `Learn more about ${page.title}`}
              show={true}
              primaryColor={primaryColor}
            />
          )}
    
          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full bg-white my-8 rounded-sm border border-slate-200 shadow-sm">
            {/* Breadcrumb (if no custom header) */}
            {!page.showHeaderImage && (
              <nav className="text-sm text-[#666] mb-8">
                <Link href="/" className="hover:underline" style={{ color: primaryColor }}>Home</Link>
                <span className="mx-2">/</span>
                <span className="text-[#333] font-bold">{page.title}</span>
              </nav>
            )}
    
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px] gap-12">
              {/* Main Content */}
              <article 
                className="prose prose-slate max-w-none prose-headings:font-serif prose-headings:font-bold prose-headings:tracking-tight prose-a:no-underline hover:prose-a:underline leading-relaxed text-slate-700"
                style={{
                  // @ts-expect-error - Custom property for Tailwind typography
                  '--tw-prose-links': primaryColor,
                }}
                dangerouslySetInnerHTML={{ __html: page.content }} 
              />
    
              {/* Sidebar */}
              <aside className="space-y-8">
                {/* Related Pages (Other site-wide pages) */}
                {sitePages && sitePages.length > 1 && (
                  <div className="bg-slate-50 border border-slate-200 p-6 rounded-sm">
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-4 border-b border-slate-200 pb-2">
                      Site Information
                    </h3>
                    <ul className="space-y-3">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {sitePages.map((p: any) => (
                         <li key={p.id}>
                           <Link 
                             href={`/${p.path}`}
                             className={`text-sm font-medium block transition-all ${p.path === subdomain ? 'font-bold pl-2 border-l-2' : 'text-slate-600 hover:text-slate-900 hover:pl-1'}`}
                             style={p.path === subdomain ? { color: primaryColor, borderColor: primaryColor } : {}}
                           >
                             {p.title}
                           </Link>
                         </li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            </div>
          </main>
    
          <PublicFooter 
            siteTitle={settings.siteTitle} 
            content={settings.siteDescription}
            links={settings.footerLinks}
          />
        </div>
      );
  }

  // Fetch current issue (latest published)
  const currentIssue = await prisma.issue.findFirst({
    where: { 
      journalId: journal.id,
      isPublished: true 
    },
    include: {
      articles: {
        where: { status: "PUBLISHED" },
        include: { author: true }
      },
      volume: true
    },
    orderBy: { datePublished: 'desc' }
  });

  // Fetch announcements
  const announcements = await prisma.announcement.findMany({
    where: { journalId: journal.id, isPublic: true },
    orderBy: { datePosted: 'desc' },
    take: 3
  });

  // Prepare Navigation Items
  const menuItems = getNavigationMenu(journal.navigationMenus);
  const footerItems = getFooterMenu(journal.navigationMenus);
const primaryColor = journal.primaryColor || "#007ab2";
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <div className="flex flex-col min-h-screen">
      {/* Shared Navbar */}
      <PublicNavbar 
        title={journal.name}
        logoUrl={journal.logoUrl}
        primaryColor={journal.primaryColor || "#007ab2"}
        menuItems={menuItems}
        user={user}
        dashboardUrl="/dashboard"
      />

      <StatTracker 
        journalId={journal.id} 
        type="JOURNAL_HOME" 
      />

      {/* Hero Section */}
      <PublicHero
          title={journal.name}
          description={journal.description || `Welcome to ${journal.name}`}
          show={true}
         primaryColor={primaryColor }
          heroBackgroundUrl={journal.heroBackgroundUrl }
       />

      {/* Main Content */}
      <div className="max-w-[1200px] mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
          {/* Left Column - Main Content */}
          <main>
            {/* Current Issue */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200">
                  <div className="p-2 rounded-full bg-slate-50 text-[#007ab2]" style={{ color: journal.primaryColor || '#007ab2' }}>
                      <BookOpen className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Current Issue
                  </h2>
              </div>
              
              {!currentIssue ? (
                <div className="p-12 text-center bg-slate-50 border border-slate-200 rounded-sm text-slate-500">
                  <p className="font-medium">No current issue published yet.</p>
                </div>
              ) : (
                <div className="space-y-10">
                  {/* Issue Info */}
                  <div className="bg-slate-50 p-6 rounded-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <strong className="text-xl text-slate-900 block mb-2 font-serif">
                            Vol {currentIssue.volume?.number} No {currentIssue.number} ({currentIssue.year})
                        </strong>
                        {currentIssue.title && (
                             <div className="text-slate-700 font-medium mb-1">{currentIssue.title}</div>
                        )}
                        {currentIssue.datePublished && (
                        <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                            Published: {new Date(currentIssue.datePublished).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                            })}
                        </span>
                        )}
                    </div>
                    {/* Optional: Add Cover Image here if available in future */}
                  </div>

                  {/* Table of Contents */}
                  <div className="space-y-6">
                     {currentIssue.articles.length === 0 ? (
                      <p className="text-sm text-slate-500 italic">No articles in this issue.</p>
                    ) : (
                      <div className="space-y-0 divide-y divide-slate-100 border-t border-slate-100">
                        {currentIssue.articles.map(article => (
                          <article key={article.id} className="py-8 group transition-colors hover:bg-slate-50/50 -mx-4 px-4 rounded-sm">
                            <div className="flex items-start gap-5">
                                <div className="mt-1.5 hidden sm:flex justify-center items-center w-10 h-10 rounded-full bg-slate-50 text-slate-300 group-hover:text-[#007ab2] group-hover:bg-blue-50/50 transition-colors flex-shrink-0">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xl font-serif font-bold mb-3 leading-tight text-slate-800 group-hover:text-[#007ab2] transition-colors">
                                    <Link 
                                        href={`/article/view/${article.id}`}
                                        className=""
                                    >
                                        {article.title}
                                    </Link>
                                    </h4>
                                    <div className="text-sm text-slate-500 mb-5 font-medium flex items-center gap-2">
                                        <span className="text-slate-400">By</span>
                                        <span className="text-slate-700">{article.author.fullName}</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-3">
                                        <Link 
                                            href={`/article/view/${article.id}`}
                                            className="px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-2"
                                        >
                                            View Article <ChevronRight className="w-3 h-3" />
                                        </Link>
                                        <Link 
                                            href={`/article/view/${article.id}`}
                                            className="px-5 py-2 rounded-full text-xs font-bold tracking-wide uppercase border border-slate-200 text-slate-600 hover:border-[#007ab2] hover:text-[#007ab2] transition-colors"
                                        >
                                            PDF
                                        </Link>
                                    </div>
                                </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Announcements */}
            {announcements.length > 0 && (
              <section className="mb-10">
                <h2 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-200">
                  Announcements
                </h2>
                <div className="space-y-6">
                  {announcements.map((ann) => (
                    <div key={ann.id} className="bg-white border border-slate-200 p-6 rounded-sm shadow-sm">
                      <h3 className="text-lg font-bold mb-2">
                        <Link 
                          href={`/announcements#${ann.id}`}
                          className="hover:underline"
                          style={{ color: journal.primaryColor || '#007ab2' }}
                        >
                          {ann.title}
                        </Link>
                      </h3>
                      <div className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-bold">
                        {new Date(ann.datePosted).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {ann.content}
                      </p>
                    </div>
                  ))}
                  <Link 
                    href="/announcements"
                    className="inline-block text-sm font-bold hover:underline"
                    style={{ color: journal.primaryColor || '#007ab2' }}
                  >
                    View All Announcements &rarr;
                  </Link>
                </div>
              </section>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="space-y-8">
            {/* Information Card */}
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {((journal as any).readersInfo || (journal as any).authorsInfo || (journal as any).librariansInfo) && (
              <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
                <h3 className="text-xs font-bold text-slate-700 px-5 py-4 bg-slate-50 border-b border-slate-200 uppercase tracking-widest flex items-center gap-2">
                   Information
                </h3>
                <nav className="p-0">
                  <ul className="divide-y divide-slate-50">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(journal as any).readersInfo && (
                      <li>
                        <Link href="/information/readers" className="flex items-center gap-3 px-5 py-4 text-sm text-slate-600 hover:text-[#007ab2] hover:bg-slate-50 transition-colors group">
                           <BookOpen className="w-4 h-4 text-slate-400 group-hover:text-[#007ab2] transition-colors" />
                           For Readers
                        </Link>
                      </li>
                    )}
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(journal as any).authorsInfo && (
                      <li>
                        <Link href="/information/authors" className="flex items-center gap-3 px-5 py-4 text-sm text-slate-600 hover:text-[#007ab2] hover:bg-slate-50 transition-colors group">
                           <PenTool className="w-4 h-4 text-slate-400 group-hover:text-[#007ab2] transition-colors" />
                           For Authors
                        </Link>
                      </li>
                    )}
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {(journal as any).librariansInfo && (
                      <li>
                        <Link href="/information/librarians" className="flex items-center gap-3 px-5 py-4 text-sm text-slate-600 hover:text-[#007ab2] hover:bg-slate-50 transition-colors group">
                           <Library className="w-4 h-4 text-slate-400 group-hover:text-[#007ab2] transition-colors" />
                           For Librarians
                        </Link>
                      </li>
                    )}
                  </ul>
                </nav>
              </div>
            )}

            {/* Language Card */}
            <div className="bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
              <h3 className="text-xs font-bold text-slate-700 px-5 py-4 bg-slate-50 border-b border-slate-200 uppercase tracking-widest flex items-center gap-2">
                 <Globe className="w-3.5 h-3.5" />
                 Language
              </h3>
              <div className="p-5">
                <select className="w-full px-3 py-2 text-sm border border-slate-300 rounded-sm focus:border-[#007ab2] focus:ring-1 focus:ring-[#007ab2] focus:outline-none bg-slate-50 cursor-pointer hover:border-slate-400 transition-colors">
                  <option>English</option>
                  <option>Français</option>
                  <option>Español</option>
                  <option>Deutsch</option>
                </select>
              </div>
            </div>
          </aside>
        </div>
      </div>

       <PublicFooter 
          siteTitle={journal.name}
          content={journal.footerContent}
          links={footerItems}
       />
      </div>
    </div>
  );
}
