import { notFound } from "next/navigation";
import { getJournalBySubdomain, JournalWithMenus } from "@/lib/journal";
import { getCurrentUser } from "@/lib/auth";
import { getNavigationMenu } from "@/lib/navigation-utils";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicFooter from "@/components/public-site/PublicFooter";
import SearchClient from "./SearchClient";

export default async function SearchPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain) as JournalWithMenus;
  const user = await getCurrentUser();

  if (!journal) {
    notFound();
  }

  const menuItems = getNavigationMenu(journal.navigationMenus);
  const primaryColor = journal.primaryColor || "#007ab2";

  return (
    <div 
      className="min-h-screen bg-cover bg-center flex flex-col relative overflow-hidden font-sans text-[#333]"
      style={{ backgroundImage: "url('/hero-science.png')" }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-400/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none animate-blob" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-400/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none animate-blob animation-delay-2000" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <PublicNavbar 
          title={journal.name}
          logoUrl={journal.logoUrl}
          primaryColor={primaryColor}
          menuItems={menuItems}
          user={user}
          dashboardUrl="/dashboard"
        />
        
        <main className="flex-1">
          <SearchClient journalId={journal.id} subdomain={subdomain} />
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
    </div>
  );
}
