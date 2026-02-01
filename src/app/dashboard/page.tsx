
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAllJournals } from "@/app/actions/site-admin-actions";
import Link from "next/link";
import { BookOpen, User as UserIcon } from "lucide-react";
import PublicNavbar from "@/components/public-site/PublicNavbar";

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
  const userJournals = allJournals.filter(_journal => 
    // This is a simplified check. Ideally, we should fetch user roles directly.
    true // For now, just show all journals so they can pick one
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
       <PublicNavbar 
          title="SciForce"
          primaryColor="#007ab2"
          menuItems={[]}
          user={user}
        />

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">My Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              My Journals
            </h2>
            <p className="text-slate-600 mb-6">Access the editorial dashboard for your journals.</p>
            
            <div className="space-y-3">
              {userJournals.map(journal => (
                 <a 
                   key={journal.id}
                   href={process.env.NODE_ENV === 'production' 
                     ? `https://${journal.subdomain}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'nistpay.in'}/dashboard`
                     : `http://${journal.subdomain}.localhost:3000/dashboard`
                   }
                   className="block p-4 border border-slate-100 rounded hover:border-blue-300 hover:bg-blue-50 transition-colors"
                 >
                    <div className="font-bold text-slate-800">{journal.name}</div>
                    <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider">{journal.subdomain}</div>
                 </a>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-blue-600" />
              Profile Settings
            </h2>
            <p className="text-slate-600 mb-6">Manage your account details and security settings.</p>
            
            <div className="space-y-3">
               <Link href="/settings/profile" className="block w-full text-left px-4 py-2 text-sm font-medium text-slate-700 bg-slate-50 rounded hover:bg-slate-100">
                 Edit Profile
               </Link>
               <Link href="/settings/change-password" className="block w-full text-left px-4 py-2 text-sm font-medium text-slate-700 bg-slate-50 rounded hover:bg-slate-100">
                 Change Password
               </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
