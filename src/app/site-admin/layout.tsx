import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, BookOpen, Settings, Users } from "lucide-react";
import LogoutLink from "@/components/auth/LogoutLink";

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
      {/* Sidebar */}
      <aside className="w-64 bg-[#1a2b3c] text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-700">
          <h1 className="font-bold text-xl tracking-tight">Site Administration</h1>
          <p className="text-xs text-slate-400 mt-1">SciForce Platforms</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link 
            href="/site-admin"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-700 hover:text-white text-slate-300 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </Link>
          <Link 
            href="/site-admin/journals"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-700 hover:text-white text-slate-300 transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Hosted Journals
          </Link>
          <Link 
            href="/site-admin/users"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-700 hover:text-white text-slate-300 transition-colors"
          >
            <Users className="w-4 h-4" />
            Site Users
          </Link>
          <Link 
            href="/site-admin/settings"
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-700 hover:text-white text-slate-300 transition-colors"
          >
            <Settings className="w-4 h-4" />
            Site Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-700 bg-[#14212e]">
           <div className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300 mb-2">
              <div className="w-9 h-9 rounded-full bg-slate-600 flex items-center justify-center font-bold text-white shadow-inner">
                  {user.fullName.charAt(0)}
              </div>
              <div className="flex-1 overflow-hidden">
                  <div className="truncate font-semibold text-white">{user.fullName}</div>
                  <div className="text-xs text-slate-500 truncate">{user.email}</div>
              </div>
           </div>
           <LogoutLink />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
