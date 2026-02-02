import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import SuperAdminSidebar from "@/components/admin/SuperAdminSidebar";

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (!user.isSuperUser) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <SuperAdminSidebar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto bg-white/50">
        <div className="relative z-10 p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
