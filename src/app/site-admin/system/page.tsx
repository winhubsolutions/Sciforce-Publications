import { getBackups, getAdminJobs, getStorageConfigs, getBackupSchedules } from "@/app/actions/admin/system-actions";
import SystemSettingsClient from "@/components/admin/SystemSettingsClient";

export const metadata = {
  title: "Storage Configuration | SciForce OJS",
  description: "Configure cloud storage providers and local disk settings.",
};

export default async function SystemManagementPage() {
  const [backups, jobs, configs, schedules] = await Promise.all([
    getBackups(),
    getAdminJobs(),
    getStorageConfigs(),
    getBackupSchedules()
  ]);

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen">
      <SystemSettingsClient 
        initialBackups={JSON.parse(JSON.stringify(backups))} 
        initialJobs={JSON.parse(JSON.stringify(jobs))} 
        initialConfigs={JSON.parse(JSON.stringify(configs))} 
        initialSchedules={JSON.parse(JSON.stringify(schedules))}
        initialTab="storage"
        hideTabs={true}
      />
    </div>
  );
}
