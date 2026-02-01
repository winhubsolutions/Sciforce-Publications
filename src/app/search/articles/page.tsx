import { getAllJournals } from "@/app/actions/site-admin-actions";
import { getSiteSettings } from "@/app/actions/site-settings-actions";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformStats } from "@/app/actions/stats-actions";
import PublicNavbar from "@/components/public-site/PublicNavbar";
import PublicFooter from "@/components/public-site/PublicFooter";
import DetailedSearch from "@/components/public-site/DetailedSearch";

export const metadata = {
  title: "Search Articles | Directory of Open Access Journals",
  description: "Browse and search through articles across all journals.",
};

export default async function ArticleSearchPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const searchParams = await props.searchParams;
  const [journals, settings, user, stats] = await Promise.all([
    getAllJournals(),
    getSiteSettings(),
    getCurrentUser(),
    getPlatformStats(),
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

      <main className="flex-1 w-full">
        <DetailedSearch
          journals={journals}
          primaryColor={settings.primaryColor}
          rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'localhost:3000'}
          stats={stats}
          initialQuery={searchParams.q}
          initialType="articles"
        />
      </main>

      <PublicFooter
        siteTitle={settings.siteTitle}
        content={settings.siteDescription}
        links={settings.footerLinks}
      />
    </div>
  );
}
