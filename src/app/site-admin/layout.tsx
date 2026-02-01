import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import SiteAdminSidebar from "@/components/admin/SiteAdminSidebar";

export default async function SiteAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user || !user.isSiteAdmin) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <SiteAdminSidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8">
        {children}
      </main>
    </div>
  );
}
