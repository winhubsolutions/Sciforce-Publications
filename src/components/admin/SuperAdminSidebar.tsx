"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { 
  Cloud, 
  FolderOpen, 
  Database, 
  Activity,
  LogOut,
  User,
  ShieldAlert,
  Terminal,
  Server,
  ExternalLink
} from "lucide-react";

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
    className={`flex items-center gap-3 px-4 py-3 text-xs font-bold transition-all border-l-[4px] ${
      isActive
        ? 'bg-blue-50 text-blue-600 border-l-blue-600'
        : 'text-slate-500 border-l-transparent hover:bg-slate-50 hover:text-slate-700'
    }`}
  >
    <span className={isActive ? 'text-blue-600' : 'text-slate-400'}>{icon}</span>
    {label}
  </Link>
);

const NavHeader = ({ label }: { label: string }) => (
  <div className="px-5 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50/50">
    {label}
  </div>
);

export default function SuperAdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 shadow-sm">
      <div className="p-6 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-3 mb-2">
            <div className="p-1.5 bg-blue-500/10 rounded-lg">
                <ShieldAlert className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tighter leading-none">System</h2>
        </div>
        <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Management Suite</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-2">
        <div className="pb-4 border-b border-slate-50">
          <NavLink href="/site-admin" label="Back to Site Admin" icon={<ExternalLink className="w-4 h-4" />} isActive={false} />
        </div>

        <NavHeader label="Infrastructure" />
        <div className="space-y-0.5">
          <NavLink href="/superadmin" label="Node Overiew" icon={<Server className="w-4 h-4" />} isActive={pathname === '/superadmin'} />
          <NavLink href="/superadmin/storage/config" label="Storage Providers" icon={<Cloud className="w-4 h-4" />} isActive={pathname === '/superadmin/storage/config'} />
          <NavLink href="/superadmin/storage/explorer" label="Storage Explorer" icon={<FolderOpen className="w-4 h-4" />} isActive={pathname === '/superadmin/storage/explorer'} />
        </div>

        <NavHeader label="Operations" />
        <div className="space-y-0.5">
          <NavLink href="/superadmin/database" label="Database Backups" icon={<Database className="w-4 h-4" />} isActive={pathname === '/superadmin/database'} />
          <NavLink href="/superadmin/jobs" label="Background Workers" icon={<Activity className="w-4 h-4" />} isActive={pathname === '/superadmin/jobs'} />
        </div>

        <NavHeader label="Tools" />
        <div className="space-y-0.5">
           <NavLink href="/superadmin/logs" label="System Logs" icon={<Terminal className="w-4 h-4" />} isActive={pathname === '/superadmin/logs'} />
           <NavLink href="/superadmin/health" label="Node Health" icon={<Activity className="w-4 h-4" />} isActive={pathname === '/superadmin/health'} />
        </div>
      </nav>

      <div className="mt-auto border-t border-slate-100">
        <div className="p-4 bg-slate-50/50">
          <NavLink href="/dashboard/profile" label="Cluster Profile" icon={<User className="w-4 h-4" />} isActive={pathname === '/dashboard/profile'} />
        </div>
        
        {session?.user && (
          <div className="p-5 border-t border-slate-100">
             <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-blue-600 font-black shrink-0 border border-slate-200">
                   {session.user.name?.charAt(0)}
                </div>
                <div className="flex flex-col min-w-0">
                   <span className="text-xs font-bold text-slate-800 truncate leading-none">{session.user.name}</span>
                   <span className="text-[9px] text-slate-500 truncate leading-tight mt-1">Super User</span>
                </div>
             </div>
             <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="mt-5 flex items-center justify-center gap-2.5 w-full py-2.5 rounded-lg border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all group"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
          </div>
        )}

        <div className="p-4 bg-slate-50 text-[8px] text-slate-400 font-bold uppercase tracking-[0.4em] text-center border-t border-slate-100">
          SciForce CMS v3.4.1
        </div>
      </div>
    </aside>
  );
}
