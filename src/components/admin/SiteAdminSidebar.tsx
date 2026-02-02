"use client";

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
  User,
  ShieldCheck,
  Building
} from "lucide-react";
import LinkNext from "next/link";

const NavLink = ({ href, icon, label, isActive, target }: { 
  href: string; 
  icon: React.ReactNode; 
  label: string;
  isActive: boolean;
  target?: string;
}) => (
  <LinkNext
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
  </LinkNext>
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
    <aside className="w-64 bg-[#1a2b3c] border-r border-white/5 flex flex-col h-screen sticky top-0 shadow-2xl">
      <div className="p-6 border-b border-white/10 bg-[#101c2a]">
        <h2 className="text-lg font-bold text-white tracking-tight leading-none mb-1">Site Admin</h2>
        <p className="text-[9px] text-[#007ab2] font-black uppercase tracking-[0.2em]">Management Console</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-0.5 mb-6">
          <NavLink href="/" label="View Public Site" icon={<Globe className="w-4 h-4" />} isActive={false} target="_blank" />
          {session?.user?.isSuperUser && (
            <NavLink href="/superadmin" label="System Console" icon={<ShieldCheck className="w-4 h-4 text-emerald-500" />} isActive={false} />
          )}
        </div>

        <NavHeader label="Management" />
        <div className="space-y-0.5 mb-6">
          <NavLink href="/site-admin" label="Dashboard" icon={<LayoutDashboard className="w-4 h-4" />} isActive={pathname === '/site-admin'} />
          <NavLink href="/site-admin/journals" label="Hosted Journals" icon={<Building className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/journals')} />
          <NavLink href="/site-admin/institutions" label="Institutions Registry" icon={<Building2 className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/institutions')} />
          <NavLink href="/site-admin/users" label="Global Users" icon={<Users className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/users')} />
        </div>

        <NavHeader label="Settings" />
        <div className="space-y-0.5 mb-6">
          <NavLink href="/site-admin/settings" label="Site Appearance" icon={<Settings className="w-4 h-4" />} isActive={pathname === '/site-admin/settings'} />
        </div>

        <NavHeader label="Insights" />
        <div className="space-y-0.5">
          <NavLink href="/site-admin/stats" label="Platform Stats" icon={<BarChart3 className="w-4 h-4" />} isActive={pathname.startsWith('/site-admin/stats')} />
        </div>
      </nav>

      <div className="mt-auto border-t border-white/5">
        <div className="p-4 bg-[#101c2a]/30">
          <NavLink href="/dashboard/profile" label="My Account" icon={<User className="w-4 h-4" />} isActive={pathname === '/dashboard/profile'} />
        </div>
        
        {session?.user && (
          <div className="p-4 border-t border-white/5">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center text-xs text-white font-bold shrink-0 border border-white/10 shadow-inner">
                   {session.user.name?.charAt(0)}
                </div>
                <div className="flex flex-col min-w-0">
                   <span className="text-xs font-bold text-white truncate leading-tight leading-none">{session.user.name}</span>
                   <span className="text-[9px] text-slate-500 truncate leading-tight mt-1">{session.user.email}</span>
                </div>
             </div>
             <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="mt-4 flex items-center gap-2.5 w-full py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all group"
             >
                <LogOut className="w-3.5 h-3.5 text-slate-600 group-hover:text-rose-500 transition-colors" />
                Logout
             </button>
          </div>
        )}

        <div className="p-4 bg-black/20 text-[8px] text-slate-600 font-bold uppercase tracking-[0.3em] text-center border-t border-white/5">
          SciForce CMS 3.4
        </div>
      </div>
    </aside>
  );
}
