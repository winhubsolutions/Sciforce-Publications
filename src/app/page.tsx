import { getCurrentJournal, JournalWithMenus } from "@/lib/journal";
import { getBaseUrl, getRootDomain } from "@/lib/domain-utils";
import { getAllJournals } from "@/app/actions/site-admin-actions";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Metadata } from "next";
import { getSiteIndexSEO, getJournalHomeSEO } from "@/lib/seo-utils";
import { getSiteSettings } from "@/app/actions/site-settings-actions";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
// JournalSearch removed

import { getCurrentUser } from "@/lib/auth";
import { Issue, Announcement, Submission, User, Volume } from "@prisma/client";
import { getNavigationMenu } from "@/lib/navigation-utils";
import GlobalSearch from "@/components/public-site/GlobalSearch";
import { getPlatformStats, getTrendingArticles } from "@/app/actions/stats-actions";
import TrendingResearch from "@/components/public-site/TrendingResearch";
import JournalCard from "@/components/public-site/JournalCard";

export async function generateMetadata(): Promise<Metadata> {
  const journal = await getCurrentJournal();
  
  if (journal) {
    const seo = getJournalHomeSEO({
      ...journal,
      description: journal.description || undefined,
      issn: journal.issn || undefined
    });
    const baseUrl = getBaseUrl();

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
  
  const seo = getSiteIndexSEO();
  
  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: seo.canonical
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

export default async function RootPage() {
  const journal = await getCurrentJournal();
  
  if (journal) {
    return <JournalHomePage journal={journal} />;
  }
  
  return <SiteIndexPage />;
}

// ============================================================================
// JOURNAL HOME PAGE (Subdomain UI)
// ============================================================================

type IssueWithArticles = Issue & {
  articles: (Submission & { author: User })[];
  volume: Volume | null;
};

async function JournalHomePage({ journal }: { journal: JournalWithMenus }) {
  const user = await getCurrentUser();
  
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
  }) as IssueWithArticles | null;

  // Fetch announcements
  const announcements: Announcement[] = await prisma.announcement.findMany({
    where: { journalId: journal.id, isPublic: true },
    orderBy: { datePosted: 'desc' },
    take: 3
  });

  // Prepare Navigation Items
  const menuItems = getNavigationMenu(journal.navigationMenus);

  return (
    <div className="min-h-screen bg-white font-sans text-[#333] flex flex-col">
      <PublicNavbar 
        title={journal.name}
        logoUrl={journal.logoUrl}
        primaryColor={"#007ab2"}
        menuItems={menuItems}
        user={user}
        dashboardUrl="/dashboard"
      />

       <PublicHero
          title={journal.name}
          description={journal.description || `Welcome to ${journal.name}`}
          show={true}
          primaryColor={"#007ab2"}
       />

      <div className="max-w-[1200px] mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
          <main>
            {/* Current Issue */}
            <section className="mb-10">
              <h2 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-200" style={{ borderColor: '#007ab2' }}>
                Current Issue
              </h2>
              
              {!currentIssue ? (
                <div className="p-8 bg-slate-50 border border-slate-200 text-center text-slate-500 text-sm rounded-sm">
                  No current issue published yet.
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Issue Info */}
                  <div className="text-sm text-slate-600 bg-slate-50 p-4 rounded-sm border border-slate-100">
                    <strong className="text-slate-900 block mb-1">Vol {currentIssue.volume?.number} No {currentIssue.number} ({currentIssue.year})</strong>
                    {currentIssue.datePublished && (
                      <span className="text-slate-500">
                        Published: {new Date(currentIssue.datePublished).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </span>
                    )}
                  </div>

                  {/* Table of Contents */}
                  <div className="space-y-6">
                     {currentIssue.articles.length === 0 ? (
                      <p className="text-sm text-slate-500 italic">No articles in this issue.</p>
                    ) : (
                      <div className="space-y-0 divide-y divide-slate-100">
                        {currentIssue.articles.map((article) => (
                          <article key={article.id} className="py-6 first:pt-0">
                            <h4 className="text-lg font-serif font-bold mb-2 leading-tight">
                              <Link 
                                href={`/article/view/${article.id}`}
                                className="hover:underline"
                                style={{ color: '#007ab2' }}
                              >
                                {article.title}
                              </Link>
                            </h4>
                            <div className="text-sm text-slate-600 mb-3">
                              {article.author.fullName}
                            </div>
                            <div className="flex gap-3 text-xs font-bold tracking-wide">
                              <Link 
                                href={`/article/view/${article.id}`}
                                className="px-3 py-1 bg-slate-100 text-slate-600 rounded-sm hover:bg-slate-200 transition-colors"
                              >
                                ABSTRACT
                              </Link>
                              <Link 
                                href={`/article/view/${article.id}`}
                                className="px-3 py-1 bg-slate-100 text-slate-600 rounded-sm hover:bg-slate-200 transition-colors"
                              >
                                PDF
                              </Link>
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
                          style={{ color: '#007ab2' }}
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
                    style={{ color: '#007ab2' }}
                  >
                    View All Announcements &rarr;
                  </Link>
                </div>
              </section>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="space-y-8">
            <div className="border border-slate-200 rounded-sm overflow-hidden">
              <h3 className="text-sm font-bold text-slate-700 px-4 py-3 bg-slate-50 border-b border-slate-200 uppercase tracking-widest">
                Information
              </h3>
              <nav className="p-0">
                <ul className="divide-y divide-slate-100">
                  {['Readers', 'Authors', 'Librarians'].map((role) => (
                    <li key={role}>
                      <Link href={`/information/${role.toLowerCase()}`} className="block px-4 py-3 text-sm text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors">
                        For {role}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        </div>
      </div>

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

// ============================================================================
// SITE INDEX (Parent Domain UI)
// ============================================================================

async function SiteIndexPage() {
  const [journals, settings, user, stats, trendingArticles] = await Promise.all([
     getAllJournals(),
     getSiteSettings(),
     getCurrentUser(),
     getPlatformStats(),
     getTrendingArticles(5)
  ]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <PublicNavbar 
        title={settings.siteTitle} 
        primaryColor={settings.primaryColor}
        menuItems={settings.navigationItems} 
        user={user}
        dashboardUrl={user?.isSiteAdmin ? "/site-admin" : "/dashboard"}
      />

      <PublicHero 
        title={settings.heroTitle}
        description={settings.heroDescription}
        show={settings.showHeroSection}
        primaryColor={settings.primaryColor}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full relative">
        <GlobalSearch 
          journals={journals} 
          primaryColor={settings.primaryColor}
          rootDomain={getRootDomain()}
          stats={stats}
        />
        
        <div className="mt-24">
           <TrendingResearch articles={trendingArticles} primaryColor={settings.primaryColor} />
        </div>

        <div id="journals" className="mt-24 pt-16 border-t border-slate-200">
           <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-3" style={{ color: settings.primaryColor }}>Journal Directory</h2>
              <h3 className="text-3xl font-serif font-black text-slate-900 tracking-tight">Our Hosted Scientific Journals</h3>
           </div>
           
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {journals.map(j => (
                  <div key={j.id} className="relative">
                     <JournalCard journal={j} primaryColor={settings.primaryColor} rootDomain={getRootDomain()} />
                  </div>
              ))}
           </div>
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
