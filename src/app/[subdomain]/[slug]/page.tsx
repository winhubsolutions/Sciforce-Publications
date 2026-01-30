import { notFound } from "next/navigation";
import { getJournalBySubdomain } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import type { Metadata } from 'next';
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicHero from "@/components/public-site/PublicHero";
import PublicFooter from "@/components/public-site/PublicFooter";

// Define local types to resolve stale Prisma client issues in IDE
interface LocalStaticPage {
  id: string;
  path: string;
  title: string;
  content: string;
  metaDescription?: string | null;
  keywords?: string | null;
  isNoIndex?: boolean;
  showInSitemap?: boolean;
  headerImage?: string | null;
  showHeaderImage?: boolean;
}

interface LocalJournal {
  id: string;
  subdomain: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  issn?: string | null;
  publisher?: string | null;
  footerContent?: string | null;
  primaryColor?: string | null;
  staticPages: LocalStaticPage[];
  navigationMenus: { id: string; type: string; label: string; url?: string | null; pageId?: string | null; page?: { path: string } | null }[];
}

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ subdomain: string, slug: string }> 
}): Promise<Metadata> {
  const { subdomain, slug } = await params;
  const journal = await getJournalBySubdomain(subdomain) as unknown as LocalJournal;
  
  if (!journal) return {};
  
  const page = journal.staticPages.find(p => p.path === slug);
  if (!page) return {};

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const url = `${baseUrl.replace('://', `://${subdomain}.`)}/${slug}`;

  return {
    title: `${page.title} | ${journal.name}`,
    description: page.metaDescription || `Read about ${page.title} on ${journal.name}.`,
    keywords: page.keywords || undefined,
    robots: page.isNoIndex ? 'noindex, nofollow' : 'index, follow',
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: page.title,
      description: page.metaDescription || journal.description || '',
      url: url,
      siteName: journal.name,
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title: page.title,
      description: page.metaDescription || journal.description || '',
    },
  };
}

export default async function CatchAllSlugPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string, slug: string }> 
}) {
  const { subdomain, slug } = await params;
  const journal = await getJournalBySubdomain(subdomain) as unknown as LocalJournal;
  const user = await getCurrentUser();

  if (!journal) notFound();

  // Find the custom page by slug
  const page = journal.staticPages.find(p => p.path === slug);
  if (!page) notFound();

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

      {/* Custom Hero with optional background image */}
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
          
          <div className="max-w-[1200px] mx-auto px-4 relative z-10">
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
      <main className="max-w-[1200px] mx-auto px-4 py-12 flex-1 w-full">
        {/* Breadcrumb (if no custom header) */}
        {!page.showHeaderImage && (
          <nav className="text-sm text-[#666] mb-8">
            <Link href="/" className="hover:underline" style={{ color: primaryColor }}>Home</Link>
            <span className="mx-2">/</span>
            <span className="text-[#333] font-bold">{page.title}</span>
          </nav>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12">
          {/* Main Content */}
          <article 
            className="prose prose-slate max-w-none prose-headings:font-serif prose-headings:font-bold prose-headings:tracking-tight prose-a:no-underline hover:prose-a:underline leading-relaxed text-slate-700"
            style={{
              // @ts-ignore
              '--tw-prose-links': primaryColor,
            }}
            dangerouslySetInnerHTML={{ __html: page.content }} 
          />

          {/* Sidebar */}
          <aside className="space-y-8">
            {/* Related Pages */}
            {journal.staticPages.length > 1 && (
              <div className="bg-slate-50 border border-slate-200 p-6 rounded-sm">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-4 border-b border-slate-200 pb-2">
                  Related Pages
                </h3>
                <ul className="space-y-3">
                  {journal.staticPages.map(p => (
                     <li key={p.id}>
                       <Link 
                         href={`/${p.path}`}
                         className={`text-sm font-medium block transition-all ${p.path === slug ? 'font-bold pl-2 border-l-2' : 'text-slate-600 hover:text-slate-900 hover:pl-1'}`}
                         style={p.path === slug ? { color: primaryColor, borderColor: primaryColor } : {}}
                       >
                         {p.title}
                       </Link>
                     </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Submission CTA */}
            <div className="border-2 p-6 rounded-sm" style={{ borderColor: primaryColor, backgroundColor: `${primaryColor}10` }}>
              <h3 className="text-sm font-bold uppercase tracking-wide mb-3" style={{ color: primaryColor }}>
                Submit Your Research
              </h3>
              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                Contribute your research to {journal.name}. We accept high-quality academic submissions year-round.
              </p>
              <Link 
                href="/dashboard/author/submit"
                className="inline-block w-full text-center text-white text-xs font-bold uppercase tracking-wide px-6 py-3 hover:opacity-90 transition-opacity rounded-sm"
                style={{ backgroundColor: primaryColor }}
              >
                Start Submission
              </Link>
            </div>
          </aside>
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
