import { getGlobalInstitutions } from "@/app/actions/admin/institution-actions";
import InstitutionsClient from "@/components/admin/InstitutionsClient";

export const metadata = {
  title: "Institutions Registry | SciForce OJS",
  description: "Global management of institutional subscriptions and IP-based access.",
};

export default async function InstitutionsPage() {
  const institutions = await getGlobalInstitutions();

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen">
      <InstitutionsClient initialInstitutions={institutions as any} />
    </div>
  );
}
