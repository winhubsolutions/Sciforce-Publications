import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/dashboard/ProfileForm";
import TwoFactorSettings from "@/components/dashboard/TwoFactorSettings";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1a2b3c] tracking-tight">User Profile</h1>
          <p className="text-[11px] text-[#007ab2] font-black uppercase tracking-widest mt-0.5">Manage your personal information</p>
        </div>
      </div>

      <ProfileForm user={user} />
      
      <TwoFactorSettings twoFactorEnabled={user.twoFactorEnabled} />
    </div>
  );
}
