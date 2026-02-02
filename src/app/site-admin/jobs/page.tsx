import { getBackups, getAdminJobs, getStorageConfigs } from "@/app/actions/admin/system-actions";
import SystemSettingsClient from "@/components/admin/SystemSettingsClient";

export const metadata = {
  title: "Background Jobs | SciForce OJS",
};

export default async function JobsManagerPage() {
  const [backups, jobs, configs] = await Promise.all([
    getBackups(),
    getAdminJobs(),
    getStorageConfigs()
  ]);

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen">
      <SystemSettingsClient 
        initialBackups={backups}
        initialJobs={jobs}
        initialConfigs={configs}
        initialTab="jobs"
        hideTabs={true}
      />
    </div>
  );
}
