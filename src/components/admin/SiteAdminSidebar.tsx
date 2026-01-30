"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Building2, 
  Users, 
  Settings, 
  Globe,
  BarChart3
} from "lucide-react";

// Define components outside to avoid React errors
const NavLink = ({ href, icon, label, isActive }: { 
  href: string; 
  icon: React.ReactNode; 
  label: string;
  isActive: boolean;
}) => (
  <Link
    href={href}
    className={`flex items-center gap-3 px-4 py-2.5 text-sm font-bold transition-colors ${
      isActive
        ? 'bg-[#007ab2] text-white'
        : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`}
  >
    {icon}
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

  return (
    <aside className="w-64 bg-[#1a2b3c] border-r border-slate-700 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-white/10">
        <h2 className="text-lg font-bold text-white">Site Admin</h2>
        <p className="text-xs text-slate-400 mt-1">System Management</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <NavHeader label="Management" />
        <div className="space-y-0.5">
          <NavLink href="/admin/journals" label="Hosted Journals" icon={<Building2 className="w-4 h-4" />} isActive={pathname === '/admin/journals'} />
          <NavLink href="/admin/users" label="Users" icon={<Users className="w-4 h-4" />} isActive={pathname === '/admin/users'} />
        </div>

        <NavHeader label="Settings" />
        <div className="space-y-0.5 pb-8">
          <NavLink href="/admin/settings/site" label="Site Settings" icon={<Settings className="w-4 h-4" />} isActive={pathname === '/admin/settings/site'} />
          <NavLink href="/admin/settings/website" label="Website" icon={<Globe className="w-4 h-4" />} isActive={pathname === '/admin/settings/website'} />
        </div>

        <NavHeader label="Statistics" />
        <div className="space-y-0.5 pb-8">
          <NavLink href="/admin/stats" label="Site Statistics" icon={<BarChart3 className="w-4 h-4" />} isActive={pathname === '/admin/stats'} />
        </div>
      </nav>

      <div className="p-4 bg-[#101c2a]/50 text-[10px] text-slate-500 font-bold uppercase tracking-widest border-t border-white/5">
        SciForce OJS 3.4
      </div>
    </aside>
  );
}
