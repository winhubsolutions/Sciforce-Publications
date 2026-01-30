import { getCurrentJournal } from "@/lib/journal";
import { getAllJournals } from "@/app/actions/site-admin-actions";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Metadata } from "next";
import { getSiteIndexSEO, getJournalHomeSEO } from "@/lib/seo-utils";
import { getSiteSettings } from "@/app/actions/site-settings-actions";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";
import JournalCard from "@/components/public-site/JournalCard";
import { getCurrentUser } from "@/lib/auth";
import { Journal, Issue, Announcement, Submission, User, Volume } from "@prisma/client";

export async function generateMetadata(): Promise<Metadata> {
  const journal = await getCurrentJournal();
  
  if (journal) {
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

async function JournalHomePage({ journal }: { journal: Journal }) {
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
  const menuItems = (journal as any).navigationMenus?.length > 0
    ? (journal as any).navigationMenus.map((item: any) => ({
        label: item.label,
        url: item.url || (item.pageId ? `/page/${item.page?.path}` : '#')
      }))
    : [
        { label: "Current", url: "/" },
        { label: "Archives", url: "/issue/archive" },
        { label: "Announcements", url: "/announcements" },
        { label: "About", url: "/about" },
    ];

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
                                href={`/article/${article.id}`}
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
                                href={`/article/${article.id}`}
                                className="px-3 py-1 bg-slate-100 text-slate-600 rounded-sm hover:bg-slate-200 transition-colors"
                              >
                                ABSTRACT
                              </Link>
                              <Link 
                                href={`/article/${article.id}`}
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
  const [journals, settings, user] = await Promise.all([
     getAllJournals(),
     getSiteSettings(),
     getCurrentUser()
  ]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      <PublicNavbar 
        title={settings.siteTitle} 
        primaryColor={settings.primaryColor}
        menuItems={settings.navigationItems} 
        user={user}
        dashboardUrl="/site-admin"
      />

      <PublicHero 
        title={settings.heroTitle}
        description={settings.heroDescription}
        show={settings.showHeroSection}
        primaryColor={settings.primaryColor}
      />

      {/* Main Content Area */}
      <main id="journals" className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-slate-200 pb-4 gap-4">
           <div>
              <h2 className="text-2xl font-serif font-bold text-slate-800 mb-2">Hosted Journals</h2>
              <p className="text-slate-500 text-sm">Explore our collection of {journals.length} active publications</p>
           </div>
           
           <div className="relative w-full md:w-64">
              <input 
                type="text" 
                placeholder="Search journals..." 
                className="w-full pl-3 pr-4 py-2 bg-white border border-slate-300 rounded-sm text-sm outline-none focus:border-blue-500"
                style={{ borderColor: 'var(--border-color)', outlineColor: settings.primaryColor }}
              />
           </div>
        </div>

        {journals.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-sm border border-slate-200 shadow-sm">
             <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-slate-400">?</span>
             </div>
             <h3 className="text-lg font-bold text-slate-800 mb-2">No Journals Found</h3>
             <p className="text-slate-500 mb-6">The registry is currently being updated. Please check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {journals.map((journal) => (
              <JournalCard 
                key={journal.id} 
                journal={journal} 
                primaryColor={settings.primaryColor}
                rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN}
              />
            ))}
          </div>
        )}
      </main>
      
      <PublicFooter 
        siteTitle={settings.siteTitle} 
        content={settings.siteDescription}
        links={settings.footerLinks}
      />
    </div>
  );
}
