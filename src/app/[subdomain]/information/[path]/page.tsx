import { notFound } from "next/navigation";
import { getBaseUrl } from "@/lib/domain-utils";
import { getJournalBySubdomain } from "@/lib/journal";
import Link from "next/link";
import type { Metadata } from 'next';
import Navbar from "@/components/journal/Navbar";
import PublicHeader from "@/components/layout/PublicHeader";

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
  twitterUrl?: string | null;
  facebookUrl?: string | null;
  linkedinUrl?: string | null;
  readersInfo?: string | null;
  authorsInfo?: string | null;
  librariansInfo?: string | null;
  staticPages: LocalStaticPage[];
  navigationMenus: { id: string; type: string; label: string; url?: string | null; page?: { path: string } | null }[];
}

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ subdomain: string, path: string }> 
}): Promise<Metadata> {
  const { subdomain, path } = await params;
  const journal = await getJournalBySubdomain(subdomain) as unknown as LocalJournal;
  
  if (!journal) return {};
  
  const page = journal.staticPages.find(p => p.path === path);
  if (!page) return {};

  const baseUrl = getBaseUrl();
  const url = `${baseUrl.replace('://', `://${subdomain}.`)}/information/${path}`;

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

export default async function CustomPage({ 
  params 
}: { 
  params: Promise<{ subdomain: string, path: string }> 
}) {
  const { subdomain, path } = await params;
  const journal = await getJournalBySubdomain(subdomain) as unknown as LocalJournal;

  if (!journal) notFound();

  // Find the custom page
  let page = journal.staticPages.find(p => p.path === path);
  
  // Fallback for Information paths if they don't have a dedicated StaticPage
  if (!page) {
    if (path === 'readers' && journal.readersInfo) {
      page = { id: 'info-readers', path: 'readers', title: 'Information For Readers', content: journal.readersInfo };
    } else if (path === 'authors' && journal.authorsInfo) {
      page = { id: 'info-authors', path: 'authors', title: 'Information For Authors', content: journal.authorsInfo };
    } else if (path === 'librarians' && journal.librariansInfo) {
      page = { id: 'info-librarians', path: 'librarians', title: 'Information For Librarians', content: journal.librariansInfo };
    }
  }

  if (!page) notFound();

  return (
    <div className="min-h-screen bg-white font-sans text-[#333]">
      {/* Masthead */}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <PublicHeader journal={journal as any} />

      {/* Navigation Bar */}
      <Navbar customItems={journal.navigationMenus} />

      {/* Main Content */}
      <div>
        {/* Dynamic Header */}
        <div 
          className={`relative overflow-hidden py-16 ${page.showHeaderImage ? 'bg-slate-900' : 'bg-[#f8fafc] border-b border-slate-200'}`}
          style={page.showHeaderImage && page.headerImage ? {
            backgroundImage: `url(${page.headerImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          } : {}}
        >
          {page.showHeaderImage && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]" />
          )}
          
          <div className="max-w-[1200px] mx-auto px-4 relative z-10">
            <h2 className={`text-4xl font-bold tracking-tight mb-2 ${page.showHeaderImage ? 'text-white' : 'text-slate-900'}`}>
              {page.title}
            </h2>
            <div className={`h-1.5 w-20 ${page.showHeaderImage ? 'bg-sky-400' : 'bg-[#007ab2]'}`} />
            
            <div className="flex items-center gap-2 mt-6 text-[11px] font-black uppercase tracking-[0.2em]">
               <Link href="/" className={`${page.showHeaderImage ? 'text-slate-300 hover:text-white' : 'text-slate-500 hover:text-[#007ab2]'}`}>Home</Link>
               <span className={page.showHeaderImage ? 'text-slate-500' : 'text-slate-300'}>/</span>
               <span className={page.showHeaderImage ? 'text-sky-300' : 'text-[#007ab2]'}>{page.title}</span>
            </div>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-16">
            <main>
              <article 
                className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-[#007ab2] prose-a:no-underline hover:prose-a:underline leading-relaxed text-slate-700"
                dangerouslySetInnerHTML={{ __html: page.content }} 
              />
            </main>

            <aside className="space-y-10">
              <div className="bg-slate-50 border border-slate-200 p-8 rounded-sm">
                <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#007ab2] rounded-full" />
                  Related Information
                </h3>
                <ul className="space-y-4">
                  {journal.staticPages.map(p => (
                     <li key={p.id}>
                       <Link 
                         href={`/information/${p.path}`}
                         className={`text-xs font-bold uppercase tracking-tight block transition-all ${p.path === path ? 'text-[#007ab2] pl-2 border-l-2 border-[#007ab2]' : 'text-slate-500 hover:text-slate-900 hover:pl-1'}`}
                       >
                         {p.title}
                       </Link>
                     </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-[#1a2b3c] text-white p-8 rounded-sm shadow-xl shadow-slate-200">
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em] mb-4 text-sky-400">Make a Submission</h3>
                <p className="text-xs text-slate-400 mb-8 leading-relaxed font-medium">
                  Contribute your research to {journal.name}. We accept high-quality academic submissions year-round.
                </p>
                <Link 
                  href="/dashboard/author/submit"
                  className="inline-block w-full text-center bg-[#007ab2] text-white text-[10px] font-black uppercase tracking-[0.2em] px-6 py-3 hover:bg-[#005a8e] transition-all shadow-lg shadow-sky-900/20"
                >
                  Start Submission
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 pt-16 pb-8">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex flex-col items-center">
            {journal.footerContent ? (
              <div 
                className="prose prose-sm max-w-none text-slate-500 text-center mb-8"
                dangerouslySetInnerHTML={{ __html: journal.footerContent }} 
              />
            ) : (
              <div className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-8">
                Powered by <span className="text-slate-600">Open Journal Systems</span>
              </div>
            )}
            
            <div className="pt-8 border-t border-slate-200 w-full flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
               <div>© {new Date().getFullYear()} {journal.name}</div>
               <div className="flex gap-6">
                  {journal.twitterUrl && <a href={journal.twitterUrl} target="_blank" className="hover:text-[#007ab2]">Twitter</a>}
                  {journal.facebookUrl && <a href={journal.facebookUrl} target="_blank" className="hover:text-[#007ab2]">Facebook</a>}
                  {journal.linkedinUrl && <a href={journal.linkedinUrl} target="_blank" className="hover:text-[#007ab2]">LinkedIn</a>}
               </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
