import { getJournalBySubdomain } from "@/lib/journal";
import { notFound } from "next/navigation";
import Link from "next/link";
import EditorialSidebar from "@/components/layout/EditorialSidebar";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import UserMenu from "@/components/layout/UserMenu";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) {
    notFound();
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-[#f3f5f7]">
      {/* OJS-Style Dark Sidebar */}
      <EditorialSidebar journalName={journal.name} journalId={journal.id} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full min-w-0">
        {/* Top bar - Dark minimal */}
        <header className="h-12 lg:h-10 bg-[#101c2a] text-slate-400 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 text-[11px] font-bold uppercase tracking-widest">
          <div className="flex items-center gap-3 lg:gap-4 overflow-x-auto">
             <Link href="/" className="hover:text-white transition-colors whitespace-nowrap text-[10px] lg:text-[11px]">Site Home</Link>
             <Link href="/dashboard/editor" className="hover:text-white transition-colors text-white whitespace-nowrap text-[10px] lg:text-[11px]">Dashboard</Link>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1600px] mx-auto w-full">
          <Breadcrumbs subdomain={subdomain} />
          <div className="dashboard-content">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
