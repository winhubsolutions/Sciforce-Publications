import { getBackups, getAdminJobs, getStorageConfigs, getBackupSchedules } from "@/app/actions/admin/system-actions";
import SystemSettingsClient, { Backup, AdminJob, StorageConfig, BackupSchedule } from "@/components/admin/SystemSettingsClient";

export const metadata = {
  title: "Database Management | Super Admin",
  description: "Secure database backup and restoration node.",
};

export default async function SuperAdminDatabasePage() {
  const [backups, jobs, configs, schedules] = await Promise.all([
    getBackups(),
    getAdminJobs(),
    getStorageConfigs(),
    getBackupSchedules()
  ]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Database Management</h1>
        <p className="text-slate-500 text-sm font-medium mt-1">Manage physical data snapshots and automated backup cycles.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <SystemSettingsClient 
          initialBackups={backups as Backup[]}
          initialJobs={jobs as AdminJob[]}
          initialConfigs={configs as StorageConfig[]}
          initialSchedules={schedules as BackupSchedule[]}
          initialTab="database"
          hideTabs={true}
        />
      </div>
    </div>
  );
}
