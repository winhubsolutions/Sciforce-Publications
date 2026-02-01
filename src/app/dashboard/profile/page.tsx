import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/dashboard/ProfileForm";
import TwoFactorSettings from "@/components/dashboard/TwoFactorSettings";

export default async function GlobalProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">User Profile</h1>
        <p className="text-slate-500 mt-1 font-medium">Manage your personal information and account security.</p>
      </div>

      <div className="space-y-8">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-6 text-slate-800 border-b pb-4 flex items-center gap-2">
            Personal Information
          </h2>
          <ProfileForm user={user} />
        </div>
        
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-6 text-slate-800 border-b pb-4 flex items-center gap-2">
            Security Settings
          </h2>
          <TwoFactorSettings twoFactorEnabled={user.twoFactorEnabled} />
        </div>
      </div>
    </div>
  );
}
