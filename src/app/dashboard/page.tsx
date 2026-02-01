
import { getRootDomain } from "@/lib/domain-utils";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAllJournals } from "@/app/actions/site-admin-actions";
import Link from "next/link";
import { BookOpen, User as UserIcon } from "lucide-react";

export default async function MainDashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // If user is Site Admin, redirect to Site Admin Dashboard
  if (user.isSiteAdmin) {
    redirect("/site-admin");
  }

  // Otherwise, show a user dashboard (My Journals / Profile)
  const allJournals = await getAllJournals();
  
  // Filter journals where the user has a role
  const userJournals = allJournals.filter(() => 
    // This is a simplified check. Ideally, we should fetch user roles directly.
    true // For now, just show all journals so they can pick one
  );

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Dashboard</h1>
        <p className="text-slate-500 mt-1 font-medium">Welcome back, {user.fullName}. Access your journals and managed content below.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#007ab2]" />
            My Journals
          </h2>
          <p className="text-slate-600 mb-6 text-sm">Access the editorial dashboard for your journals.</p>
          
          <div className="space-y-3">
            {userJournals.map(journal => (
               <a 
                 key={journal.id}
                 href={process.env.NODE_ENV === 'production' 
                   ? `https://${journal.subdomain}.${getRootDomain()}/dashboard`
                   : `http://${journal.subdomain}.localhost:3000/dashboard`
                 }
                 className="block p-4 border border-slate-100 rounded hover:border-[#007ab2] hover:bg-slate-50 transition-all group"
               >
                  <div className="font-bold text-slate-800 group-hover:text-[#007ab2]">{journal.name}</div>
                  <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-black">{journal.subdomain}</div>
               </a>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-[#007ab2]" />
            Profile Settings
          </h2>
          <p className="text-slate-600 mb-6 text-sm">Manage your account details and security settings.</p>
          
          <div className="space-y-3">
             <Link href="/dashboard/profile" className="block w-full text-center px-4 py-3 text-xs font-bold uppercase tracking-widest text-slate-700 bg-slate-100 rounded hover:bg-[#007ab2] hover:text-white transition-all shadow-sm">
               Edit Profile & Security
             </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
