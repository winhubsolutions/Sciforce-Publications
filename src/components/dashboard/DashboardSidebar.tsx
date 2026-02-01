"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { 
  LayoutDashboard, 
  User, 
  ShieldCheck, 
  LogOut,
  Globe,
  Settings,
  BookOpen
} from "lucide-react";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isActive = (path: string) => {
    if (path === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(path);
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-[#1a2b3c] sticky top-0 h-screen text-slate-300 shrink-0">
      <div className="bg-[#101c2a] p-4 text-white font-bold text-sm tracking-tight border-b border-white/5 flex flex-col gap-1">
         <span className="truncate">SciForce Platform</span>
         <span className="text-[9px] text-[#007ab2] uppercase tracking-[0.2em]">User Dashboard</span>
      </div>

      <nav className="flex-1 overflow-y-auto pt-4">
        <div className="space-y-0.5">
          <SidebarLink 
            href="/dashboard" 
            label="My Journals" 
            icon={<BookOpen className="w-4 h-4" />} 
            active={isActive('/dashboard') && !pathname.includes('/profile')} 
          />
          <SidebarLink 
            href="/dashboard/profile" 
            label="My Profile" 
            icon={<User className="w-4 h-4" />} 
            active={isActive('/dashboard/profile')} 
          />
        </div>

        {session?.user?.isSiteAdmin && (
          <>
            <div className="px-4 pt-6 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Administration
            </div>
            <div className="space-y-0.5">
              <SidebarLink 
                href="/site-admin" 
                label="Site Management" 
                icon={<ShieldCheck className="w-4 h-4" />} 
                active={false} 
              />
            </div>
          </>
        )}

        <div className="px-4 pt-6 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Public Site
        </div>
        <div className="space-y-0.5">
          <SidebarLink 
            href="/" 
            label="View Homepage" 
            icon={<Globe className="w-4 h-4" />} 
            active={false} 
          />
        </div>
      </nav>

      {session?.user && (
         <div className="mt-auto border-t border-white/5">
            <div className="p-4">
               <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-700/50 flex items-center justify-center text-sm text-white font-bold shrink-0 border border-white/10 uppercase">
                     {session.user.name?.charAt(0)}
                  </div>
                  <div className="flex flex-col min-w-0">
                     <span className="text-sm font-bold text-white truncate leading-tight">{session.user.name}</span>
                     <span className="text-[10px] text-slate-500 truncate leading-tight font-medium">{session.user.email}</span>
                  </div>
               </div>
            </div>

            <div className="pb-4">
               <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs font-bold text-slate-400 border-l-[3px] border-l-transparent hover:bg-white/5 hover:text-white transition-all group"
               >
                  <LogOut className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                  Sign Out
               </button>
            </div>
         </div>
      )}

      <div className="p-4 bg-black/20 text-[9px] text-slate-600 font-bold uppercase tracking-widest">
         SciForce OJS 3.4
      </div>
    </aside>
  );
}

function SidebarLink({ href, label, icon, active }: { href: string; label: string; icon: React.ReactNode; active?: boolean }) {
  return (
    <Link
      href={href}
      className={`
        flex items-center gap-2.5 px-4 py-3 text-xs font-semibold border-l-[3px] transition-all
        ${active 
            ? "bg-[#101c2a] text-white border-l-[#007ab2]" 
            : "text-slate-400 border-l-transparent hover:bg-white/5 hover:text-slate-200"
        }
      `}
    >
      <span className={`${active ? 'text-[#007ab2]' : ''} flex-shrink-0`}>{icon}</span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
