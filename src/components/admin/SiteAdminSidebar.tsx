"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { 
  Building2, 
  Users, 
  Settings, 
  Globe,
  BarChart3,
  LogOut,
  LayoutDashboard,
  User
} from "lucide-react";

// Define components outside to avoid React errors
const NavLink = ({ href, icon, label, isActive, target }: { 
  href: string; 
  icon: React.ReactNode; 
  label: string;
  isActive: boolean;
  target?: string;
}) => (
  <Link
    href={href}
    target={target}
    className={`flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-colors border-l-[3px] ${
      isActive
        ? 'bg-[#101c2a] text-white border-l-[#007ab2]'
        : 'text-slate-400 border-l-transparent hover:bg-white/5 hover:text-white'
    }`}
  >
    <span className={isActive ? 'text-[#007ab2]' : ''}>{icon}</span>
    {label}
  </Link>
);

const NavHeader = ({ label }: { label: string }) => (
  <div className="px-4 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
    {label}
  </div>
);

export default function SiteAdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="w-64 bg-[#1a2b3c] border-r border-white/5 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-white/10 bg-[#101c2a]">
        <h2 className="text-lg font-bold text-white tracking-tight">Site Admin</h2>
        <p className="text-[10px] text-[#007ab2] font-black uppercase tracking-[0.2em] mt-1">System Management</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-0.5 mb-4">
          <NavLink href="/" label="View Site" icon={<Globe className="w-4 h-4" />} isActive={false} target="_blank" />
        </div>

        <NavHeader label="Management" />
        <div className="space-y-0.5">
          <NavLink href="/site-admin" label="Dashboard" icon={<LayoutDashboard className="w-4 h-4" />} isActive={pathname === '/site-admin' || pathname === '/admin'} />
          <NavLink href="/site-admin/journals" label="Hosted Journals" icon={<Building2 className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/journals') || pathname.startsWith('/admin/journals')} />
          <NavLink href="/site-admin/users" label="Users" icon={<Users className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/users') || pathname.startsWith('/admin/users')} />
          <NavLink href="/dashboard/profile" label="My Profile" icon={<User className="w-4 h-4" />} isActive={pathname === '/dashboard/profile'} />
        </div>

        <NavHeader label="Settings" />
        <div className="space-y-0.5 pb-8">
          <NavLink href="/site-admin/settings" label="Site Settings" icon={<Settings className="w-4 h-4" />} isActive={pathname === '/site-admin/settings' || pathname === '/admin/settings'} />
          <NavLink href="/site-admin/settings/website" label="Website" icon={<Globe className="w-4 h-4" />} isActive={pathname === '/site-admin/settings/website' || pathname === '/admin/settings/website'} />
        </div>

        <NavHeader label="Statistics" />
        <div className="space-y-0.5 pb-8">
          <NavLink href="/site-admin/stats" label="Site Statistics" icon={<BarChart3 className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/stats') || pathname.startsWith('/admin/stats')} />
        </div>
      </nav>

      {session?.user && (
         <div className="mt-auto border-t border-white/5">
            <div className="p-4">
               <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-700/50 flex items-center justify-center text-sm text-white font-bold shrink-0 border border-white/10">
                     {session.user.name?.charAt(0)}
                  </div>
                  <div className="flex flex-col min-w-0">
                     <span className="text-sm font-bold text-white truncate leading-tight">{session.user.name}</span>
                     <span className="text-[10px] text-slate-500 truncate leading-tight">{session.user.email}</span>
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

      <div className="p-4 bg-black/20 text-[9px] text-slate-600 font-bold uppercase tracking-widest border-t border-white/5">
        SciForce OJS 3.4
      </div>
    </aside>
  );
}
