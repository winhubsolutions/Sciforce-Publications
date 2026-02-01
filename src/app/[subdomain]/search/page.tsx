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
    <div className="min-h-screen bg-white font-sans text-[#333] flex flex-col">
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
  );
}
