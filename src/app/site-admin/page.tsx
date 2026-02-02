import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { BookOpen, Users, FileText, ArrowRight, ShieldAlert } from "lucide-react";

export default async function SiteAdminDashboard() {
  const user = await getCurrentUser();
  const isSuperUser = !!user?.isSuperUser;
  
  if (!prisma) return <div>Database Connection Error</div>;

  const journalCount = await prisma.journal.count();
  const userCount = await prisma.user.count();
  const submissionCount = await prisma.submission.count();

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Site Administration</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Journals</h3>
              <BookOpen className="w-5 h-5 text-blue-600" />
           </div>
           <div className="text-3xl font-bold text-slate-900">{journalCount}</div>
           <p className="text-xs text-slate-500 mt-1">Hosted on this site</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Total Users</h3>
              <Users className="w-5 h-5 text-green-600" />
           </div>
           <div className="text-3xl font-bold text-slate-900">{userCount}</div>
           <p className="text-xs text-slate-500 mt-1">Registered accounts</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Submissions</h3>
              <FileText className="w-5 h-5 text-purple-600" />
           </div>
           <div className="text-3xl font-bold text-slate-900">{submissionCount}</div>
           <p className="text-xs text-slate-500 mt-1">Across all journals</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Quick Actions</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/site-admin/journals" className="group p-4 border border-slate-200 rounded-md hover:border-blue-500 hover:bg-blue-50 transition-all">
                <div className="font-bold text-slate-800 group-hover:text-blue-700 mb-1 flex items-center gap-2">
                    Create New Journal <ArrowRight className="w-4 h-4" />
                </div>
                <p className="text-sm text-slate-500">Launch a new hosted journal with its own subdomain.</p>
            </Link>
             <Link href="/site-admin/users" className="group p-4 border border-slate-200 rounded-md hover:border-blue-500 hover:bg-blue-50 transition-all">
                <div className="font-bold text-slate-800 group-hover:text-blue-700 mb-1 flex items-center gap-2">
                    Manage Users <ArrowRight className="w-4 h-4" />
                </div>
                <p className="text-sm text-slate-500">Search and edit user accounts across the system.</p>
            </Link>
             <Link href="/site-admin/settings" className="group p-4 border border-slate-200 rounded-md hover:border-blue-500 hover:bg-blue-50 transition-all">
                <div className="font-bold text-slate-800 group-hover:text-blue-700 mb-1 flex items-center gap-2">
                    Site Configuration <ArrowRight className="w-4 h-4" />
                </div>
                <p className="text-sm text-slate-500">Update global site branding and language settings.</p>
            </Link>
        </div>
      </div>

      {isSuperUser && (
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-slate-800 uppercase tracking-tight">System Infrastructure</h3>
                </div>
                <span className="text-[10px] font-black text-blue-600 border border-blue-100 px-2 py-0.5 rounded uppercase tracking-widest">Master Access</span>
            </div>
            <div className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="max-w-xl">
                    <h4 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">Operational Management Console</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">
                        Access technical controls for database integrity, storage nodes, 
                        and system-wide diagnostics. 
                        <strong> Exclusively for the technical team.</strong>
                    </p>
                </div>
                <Link 
                    href="/superadmin" 
                    className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-bold text-sm transition-all shadow-md shadow-blue-600/10 whitespace-nowrap"
                >
                    Open Console
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
      )}
    </div>
  );
}
