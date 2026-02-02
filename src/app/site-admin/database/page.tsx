import { getBackups, getAdminJobs, getStorageConfigs, updateBackupSchedule } from "@/app/actions/admin/system-actions";
import SystemSettingsClient from "@/components/admin/SystemSettingsClient";

export const metadata = {
  title: "Database Management | SciForce OJS",
};

export default async function DatabaseManagementPage() {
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
        initialTab="database"
        hideTabs={true}
      />
    </div>
  );
}
