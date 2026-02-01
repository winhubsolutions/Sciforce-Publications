"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { 
  FileText, 
  Layers, 
  Megaphone, 
  Fingerprint, 
  Landmark, 
  CreditCard, 
  Settings, 
  Globe, 
  GitBranch, 
  Truck, 
  Users, 
  BarChart3, 
  Inbox,
  Menu,
  X,
  FilePlus,
  User as UserIcon,
  LogOut
} from "lucide-react";

export default function EditorialSidebar({ journalName, journalId }: { journalName: string; journalId: string }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Helper to determine if user is Editor or Author for this context
  const isAuthorView = pathname.includes('/dashboard/author');
  
  const isAdmin = session?.user?.roles?.some(
    r => r.journalId === journalId && r.role === "ADMIN"
  );
  
  // Also check if user is Site Admin (superuser)
  const isSiteAdmin = session?.user?.isSiteAdmin;
  const hasAdminAccess = isAdmin || isSiteAdmin;

  const isActive = (path: string) => {
      if (path === `/dashboard/editor` || path === `/dashboard/author`) return pathname === path;
      return pathname.startsWith(path);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const sidebarContent = (
    <>
      <div className="bg-[#101c2a] p-4 text-white font-bold text-sm tracking-tight border-b border-white/5 flex flex-col gap-1">
         <span className="truncate">{journalName}</span>
         <span className="text-[9px] text-[#007ab2] uppercase tracking-[0.2em]">{isAuthorView ? 'Author Dashboard' : 'Editorial Center'}</span>
      </div>

      <nav className="flex-1 overflow-y-auto pt-2">
        <div className="space-y-0.5 mb-4">
           <SidebarLink 
             onClick={closeMobileMenu} 
             active={false} 
             href={`/`} 
             label="View Site" 
             icon={<Globe className="w-4 h-4" />} 
             target="_blank"
           />
        </div>

        {isAuthorView ? (
          <div className="space-y-0.5">
            <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/author`)} href={`/dashboard/author`} label="My Submissions" icon={<Inbox className="w-4 h-4" />} />
            <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/author/submit`)} href={`/dashboard/author/submit`} label="New Submission" icon={<FilePlus className="w-4 h-4" />} />
            <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/author/profile`)} href={`/dashboard/author/profile`} label="My Profile" icon={<UserIcon className="w-4 h-4" />} />
          </div>
        ) : (
          <>
            <div className="space-y-0.5">
              <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor`)} href={`/dashboard/editor`} label="Submissions" icon={<Inbox className="w-4 h-4" />} />
              <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/issues`)} href={`/dashboard/editor/issues`} label="Issues" icon={<Layers className="w-4 h-4" />} />
              <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/announcements`)} href={`/dashboard/editor/announcements`} label="Announcements" icon={<Megaphone className="w-4 h-4" />} />

              <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/settings/journal?tab=doi`)} href={`/dashboard/editor/settings/journal?tab=doi`} label="DOIs" icon={<Fingerprint className="w-4 h-4" />} />
              <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/institutions`)} href={`/dashboard/editor/institutions`} label="Institutions" icon={<Landmark className="w-4 h-4" />} />
              {hasAdminAccess && (
                  <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/payments`)} href={`/dashboard/editor/payments`} label="Payments" icon={<CreditCard className="w-4 h-4" />} />
              )}
            </div>

            {hasAdminAccess && (
              <>
                <NavHeader label="Settings" />
                <div className="space-y-0.5">
                  <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/settings/journal`)} href={`/dashboard/editor/settings/journal`} label="Journal" icon={<Settings className="w-4 h-4" />} />
                  <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/settings/website`)} href={`/dashboard/editor/settings/website`} label="Website" icon={<Globe className="w-4 h-4" />} />
                  <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/settings/workflow`)} href={`/dashboard/editor/settings/workflow`} label="Workflow" icon={<GitBranch className="w-4 h-4" />} />
                  <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/settings/distribution`)} href={`/dashboard/editor/settings/distribution`} label="Distribution" icon={<Truck className="w-4 h-4" />} />

                </div>
              </>
            )}

            <NavHeader label="Users" />
            <div className="space-y-0.5">
               <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/users`)} href={`/dashboard/editor/users`} label="Users & Roles" icon={<Users className="w-4 h-4" />} />
            </div>

            <NavHeader label="Statistics" />
            <div className="space-y-0.5">
              <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/stats`)} href={`/dashboard/editor/stats`} label="Journal" icon={<BarChart3 className="w-4 h-4" />} />
            </div>

            <NavHeader label="Tools" />
            <div className="space-y-0.5">
                <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/tools/import-export`)} href={`/dashboard/editor/tools/import-export`} label="Import/Export" icon={<Truck className="w-4 h-4" />} />
                <SidebarLink onClick={closeMobileMenu} active={isActive(`/dashboard/editor/reports`)} href={`/dashboard/editor/reports`} label="Reports" icon={<FileText className="w-4 h-4" />} />
            </div>
          </>
        )}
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

      <div className="p-4 bg-black/20 text-[9px] text-slate-600 font-bold uppercase tracking-widest">
         SciForce OJS 3.4
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-[#1a2b3c] sticky top-0 h-screen text-slate-300">
        {sidebarContent}
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="lg:hidden fixed bottom-6 left-6 z-40 w-14 h-14 rounded-full bg-[#1a2b3c] text-white shadow-xl flex items-center justify-center hover:bg-[#243647] transition-colors touch-manipulation"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="lg:hidden fixed inset-0 bg-black/60 z-50"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Drawer */}
          <aside className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-[#1a2b3c] text-slate-300 z-50 flex flex-col animate-slide-in-left shadow-2xl">
            {/* Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white touch-manipulation z-10"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>

            {sidebarContent}
          </aside>
        </>
      )}

      <style jsx>{`
        @keyframes slide-in-left {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-left {
          animation: slide-in-left 0.3s ease-out;
        }
      `}</style>
    </>
  );
}

function NavHeader({ label }: { label: string }) {
  return (
      <div className="px-4 pt-5 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          {label}
      </div>
  );
}

function SidebarLink({ href, label, icon, active, onClick, target }: { href: string; label: string; icon: React.ReactNode; active?: boolean; onClick?: () => void; target?: string }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      target={target}
      className={`
        flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold border-l-[3px] transition-all touch-manipulation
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
