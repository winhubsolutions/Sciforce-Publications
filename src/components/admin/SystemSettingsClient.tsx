"use client";

import { useState, useTransition } from "react";
import { 
  Database, 
  Activity,
  Plus, 
  Trash2, 
  Download, 
  RefreshCw, 
  Shield, 
  Save,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Loader2,
  Settings,
  Cloud,
  Server,
  RotateCcw
} from "lucide-react";
import { 
  createDatabaseBackup, 
  getBackups, 
  getAdminJobs, 
  getStorageConfigs, 
  updateStorageConfig,
  deleteBackup,
  restoreDatabaseFromBackup,
  updateBackupSchedule,
  migrateStorage
} from "@/app/actions/admin/system-actions";
import { format } from "date-fns";

export interface Backup {
  id: string;
  filename: string;
  size: number;
  createdAt: string | Date;
}

export interface AdminJob {
  id: string;
  type: string;
  status: string;
  progress: number;
  message: string | null;
  logs?: string | null;
  createdAt: string | Date;
  completedAt?: string | Date | null;
}

export interface StorageConfig {
  id: string;
  provider: string;
  config: any;
  isActive: boolean;
}

export interface BackupSchedule {
  id?: string;
  frequency: string;
  time: string;
  keepCount: number;
  isActive: boolean;
}

interface SystemSettingsClientProps {
  initialBackups: Backup[];
  initialJobs: AdminJob[];
  initialConfigs: StorageConfig[];
  initialSchedules?: BackupSchedule[];
  initialTab?: "database" | "storage" | "jobs";
  hideTabs?: boolean;
}

export default function SystemSettingsClient({ 
  initialBackups, 
  initialJobs, 
  initialConfigs,
  initialSchedules = [],
  initialTab = "database",
  hideTabs = false
}: SystemSettingsClientProps) {
  const [activeTab, setActiveTab] = useState<"database" | "storage" | "jobs">(initialTab);
  const [backups, setBackups] = useState<Backup[]>(initialBackups);
  const [jobs, setJobs] = useState<AdminJob[]>(initialJobs);
  const [configs, setConfigs] = useState<StorageConfig[]>(initialConfigs);
  const [schedules, setSchedules] = useState(initialSchedules);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [scheduleForm, setScheduleForm] = useState(initialSchedules[0] || {
    frequency: "DAILY",
    time: "00:00",
    keepCount: 7,
    isActive: true
  });

  const [storageForm, setStorageForm] = useState<{ provider: string, config: any, isActive: boolean }>({
    provider: "AMAZON_S3",
    config: {
      bucket: "",
      region: "",
      accessKey: "",
      secretKey: "",
      endpoint: "",
    },
    isActive: false
  });

  const [selectedJob, setSelectedJob] = useState<AdminJob | null>(null);

  const handleSelectProvider = (providerName: string) => {
    const providerKey = providerName.toUpperCase().replace(/\s/g, '_');
    const existing = configs.find(c => c.provider === providerKey);
    
    if (existing) {
        setStorageForm({
            provider: existing.provider,
            config: existing.config as any,
            isActive: existing.isActive
        });
    } else {
        // Default structures for new configs
        let defaultConfig = {};
        if (providerKey === 'LOCAL_DISK') defaultConfig = { path: "./public/uploads" };
        else if (providerKey === 'AMAZON_S3') defaultConfig = { bucket: "", region: "", accessKey: "", secretKey: "", endpoint: "" };
        else if (providerKey === 'VERCEL_BLOB') defaultConfig = { token: "" };
        else if (providerKey === 'GOOGLE_CLOUD_STORAGE') defaultConfig = { bucket: "", projectId: "", clientEmail: "", privateKey: "" };

        setStorageForm({
            provider: providerKey,
            config: defaultConfig,
            isActive: false
        });
    }
  };

  const handleMigrateStorage = (targetProvider: string) => {
    if (!confirm(`This will attempt to migrate ALL files to ${targetProvider}. This process may take a long time. Continue?`)) return;
    startTransition(async () => {
        const res = await migrateStorage(targetProvider);
        if (res.success) {
            setMessage({ type: "success", text: "Storage migration job started." });
            const updatedJobs = await getAdminJobs();
            setJobs(updatedJobs);
        } else {
            setMessage({ type: "error", text: "Failed to start migration." });
        }
    });
  };

  const handleRestoreBackup = (id: string) => {
    if (!confirm("CRITICAL WARNING: Restoring a database will overwrite ALL current data. Are you absolutely sure?")) return;
    startTransition(async () => {
      const res = await restoreDatabaseFromBackup(id);
      if (res.success) {
        setMessage({ type: "success", text: "Restoration job started." });
        const updatedJobs = await getAdminJobs();
        setJobs(updatedJobs);
      } else {
        setMessage({ type: "error", text: res.error || "Failed to start restoration." });
      }
    });
  };

  const handleUpdateSchedule = () => {
    startTransition(async () => {
      const res = await updateBackupSchedule(scheduleForm);
      if (res.success) {
        setMessage({ type: "success", text: "Backup schedule updated." });
      } else {
        setMessage({ type: "error", text: "Failed to update schedule." });
      }
    });
  };

  const handleSaveStorageConfig = () => {
    startTransition(async () => {
      const res = await updateStorageConfig(storageForm.provider, storageForm.config, storageForm.isActive);
      if (res.success) {
        setMessage({ type: "success", text: "Storage configuration saved." });
        const updatedConfigs = await getStorageConfigs();
        setConfigs(updatedConfigs);
      } else {
        setMessage({ type: "error", text: "Failed to save configuration." });
      }
    });
  };

  const handleCreateBackup = () => {
    startTransition(async () => {
      const res = await createDatabaseBackup();
      if (res.success) {
        setMessage({ type: "success", text: "Database backup job started." });
        const updatedJobs = await getAdminJobs();
        setJobs(updatedJobs);
      } else {
        setMessage({ type: "error", text: res.error || "Failed to start backup." });
      }
    });
  };

  const handleDeleteBackup = (id: string) => {
    if (!confirm("Delete this backup?")) return;
    startTransition(async () => {
      const res = await deleteBackup(id);
      if (res.success) {
        const updatedBackups = await getBackups();
        setBackups(updatedBackups);
      }
    });
  };

  const tabs = [
    { id: "database", label: "Database Management", icon: <Database className="w-4 h-4" /> },
    { id: "storage", label: "Provider Config", icon: <Cloud className="w-4 h-4" /> },
    { id: "jobs", label: "Background Jobs", icon: <Activity className="w-4 h-4" /> }
  ];

  return (
    <div className="space-y-6">
      {message && (
        <div className={`mb-6 flex items-center justify-between gap-4 px-6 py-4 rounded-xl text-sm font-bold border transition-all ${
          message.type === "success" 
            ? "bg-emerald-50 border-emerald-100 text-emerald-700" 
            : "bg-rose-50 border-rose-100 text-rose-700"
        }`}>
          <div className="flex items-center gap-3">
            {message.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            {message.text}
          </div>
          <button onClick={() => setMessage(null)} className="text-lg leading-none hover:opacity-50">×</button>
        </div>
      )}

      {/* Tabs Navigation */}
      {!hideTabs && (
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all rounded-lg ${
                activeTab === tab.id
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Content Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {activeTab === "database" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            <div className="lg:col-span-2">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">Available Backups</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Physical files stored on the server.</p>
                </div>
                <button 
                  onClick={handleCreateBackup}
                  disabled={isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
                >
                  {isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                  Create Manual Backup
                </button>
              </div>

              <div className="divide-y divide-slate-50">
                {backups.length === 0 ? (
                    <div className="p-12 text-center">
                        <Database className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <h4 className="font-bold text-slate-400">No backups found</h4>
                        <p className="text-sm text-slate-300">Create your first database backup to protect your data.</p>
                    </div>
                ) : (
                    backups.map((backup) => (
                        <div key={backup.id} className="p-4 flex items-center justify-between hover:bg-slate-50 group transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                    <Database className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm">{backup.filename}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-[11px] text-slate-500 flex items-center gap-1 font-medium bg-slate-100 px-2 py-0.5 rounded-full">
                                            <Clock className="w-3 h-3" />
                                            {format(new Date(backup.createdAt), 'PPP p')}
                                        </span>
                                        <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                                            {(backup.size / 1024 / 1024).toFixed(2)} MB
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => handleRestoreBackup(backup.id)}
                                    title="Restore this backup"
                                    className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                </button>
                                <a 
                                    href={`/api/admin/backup/download/${backup.id}`}
                                    download={backup.filename}
                                    title="Download SQL file"
                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                >
                                    <Download className="w-4 h-4" />
                                </a>
                                <button 
                                    onClick={() => handleDeleteBackup(backup.id)}
                                    title="Delete backup"
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
              </div>
            </div>

            <div className="p-6 bg-slate-50/30">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <Clock className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-800">Backup Schedule</h3>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Frequency</label>
                  <select 
                    value={scheduleForm.frequency}
                    onChange={(e) => setScheduleForm({...scheduleForm, frequency: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                  >
                    <option value="HOURLY">Every Hour</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Time (24h)</label>
                  <input 
                    type="time" 
                    value={scheduleForm.time}
                    onChange={(e) => setScheduleForm({...scheduleForm, time: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Backups to keep</label>
                  <input 
                    type="number" 
                    value={scheduleForm.keepCount}
                    onChange={(e) => setScheduleForm({...scheduleForm, keepCount: parseInt(e.target.value)})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                  />
                  <p className="text-[10px] text-slate-400 mt-2 italic">Oldest backups are automatically pruned.</p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                    <button 
                        onClick={handleUpdateSchedule}
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-slate-200"
                    >
                        Save Schedule
                    </button>
                    <p className="text-center text-[11px] text-slate-400 mt-4 flex items-center justify-center gap-1">
                        <Shield className="w-3 h-3" />
                        Next run: {scheduleForm.frequency === 'DAILY' ? 'Today' : 'Scheduled'} at {scheduleForm.time}
                    </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "storage" && (
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-1 space-y-3">
                <h3 className="font-bold text-slate-800 mb-4">Storage Providers</h3>
                {["Local Disk", "Amazon S3", "Vercel Blob", "Google Cloud Storage"].map((p) => (
                  <button
                    key={p}
                    onClick={() => handleSelectProvider(p)}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all group ${
                      storageForm.provider === p.toUpperCase().replace(/\s/g, '_')
                        ? "border-blue-600 bg-blue-50/30 text-blue-700"
                        : "border-slate-100 hover:border-slate-200 text-slate-600"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {p === "Amazon S3" && <Cloud className="w-4 h-4" />}
                      {p === "Local Disk" && <Server className="w-4 h-4" />}
                      {p === "Vercel Blob" && <Activity className="w-4 h-4" />}
                      <span className="text-sm font-bold tracking-tight">{p}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${
                      storageForm.provider === p.toUpperCase().replace(/\s/g, '_') ? "translate-x-1" : "opacity-0 group-hover:opacity-100"
                    }`} />
                  </button>
                ))}

                <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <div className="flex items-center gap-2 text-amber-700 mb-2">
                        <Shield className="w-4 h-4" />
                        <h4 className="text-xs font-black uppercase tracking-tighter">Site Security</h4>
                    </div>
                    <p className="text-[11px] text-amber-600/80 leading-relaxed font-medium">
                        Ensure your API keys have only <strong>Read/Write</strong> permissions. Never use root or owner accounts for storage integrations.
                    </p>
                </div>
              </div>

              <div className="lg:col-span-3 space-y-8">
                <div className="bg-slate-50/50 p-8 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-lg font-black text-slate-800 tracking-tight">Configuration: {storageForm.provider.replace(/_/g, ' ')}</h3>
                        <p className="text-sm text-slate-500">Credentials are stored encrypted in the platform database.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <span className="text-xs font-bold text-slate-500 uppercase">Set as Active</span>
                            <input 
                                type="checkbox" 
                                checked={storageForm.isActive}
                                onChange={(e) => setStorageForm({...storageForm, isActive: e.target.checked})}
                                className="w-5 h-5 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                            />
                        </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {storageForm.provider === 'LOCAL_DISK' && (
                        <div className="md:col-span-2">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Upload Directory Path</label>
                            <input 
                                type="text"
                                value={storageForm.config.path}
                                onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, path: e.target.value }})}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                placeholder="./public/uploads"
                            />
                        </div>
                    )}

                    {storageForm.provider === 'AMAZON_S3' && (
                        <>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Bucket Name</label>
                                <input 
                                    type="text"
                                    value={storageForm.config.bucket}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, bucket: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Region</label>
                                <input 
                                    type="text"
                                    value={storageForm.config.region}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, region: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    placeholder="us-east-1"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Access Key ID</label>
                                <input 
                                    type="text"
                                    value={storageForm.config.accessKey}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, accessKey: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Secret Access Key</label>
                                <input 
                                    type="password"
                                    value={storageForm.config.secretKey}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, secretKey: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Endpoint (Optional for S3-Compatible)</label>
                                <input 
                                    type="text"
                                    value={storageForm.config.endpoint}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, endpoint: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    placeholder="https://nyc3.digitaloceanspaces.com"
                                />
                            </div>
                        </>
                    )}

                    {storageForm.provider === 'VERCEL_BLOB' && (
                        <div className="md:col-span-2">
                             <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">BLOB_READ_WRITE_TOKEN</label>
                             <input 
                                type="password"
                                value={storageForm.config.token}
                                onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, token: e.target.value }})}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                            />
                        </div>
                    )}

                    {storageForm.provider === 'GOOGLE_CLOUD_STORAGE' && (
                        <>
                             <div className="md:col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Bucket Name</label>
                                <input 
                                    type="text"
                                    value={storageForm.config.bucket}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, bucket: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Project ID</label>
                                <input 
                                    type="text"
                                    value={storageForm.config.projectId}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, projectId: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Client Email</label>
                                <input 
                                    type="email"
                                    value={storageForm.config.clientEmail}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, clientEmail: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Private Key</label>
                                <textarea 
                                    value={storageForm.config.privateKey}
                                    onChange={(e) => setStorageForm({...storageForm, config: { ...storageForm.config, privateKey: e.target.value }})}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-mono focus:ring-2 focus:ring-blue-500/20 outline-none h-32"
                                    placeholder="-----BEGIN PRIVATE KEY-----\n..."
                                />
                            </div>
                        </>
                    )}
                  </div>

                  <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-8">
                    <button 
                         onClick={() => handleMigrateStorage(storageForm.provider)}
                         className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-bold text-sm bg-blue-50/50 px-4 py-2 rounded-lg transition-all"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Migrate All Files to this Provider
                    </button>
                    <button 
                        onClick={handleSaveStorageConfig}
                        className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-8 py-3 rounded-xl text-sm transition-all shadow-lg flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {activeTab === "jobs" && (
          <div>
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800">System Activity</h3>
              <p className="text-xs text-slate-500 mt-1">Real-time status of background operations.</p>
            </div>
            
            <div className="divide-y divide-slate-100">
              {jobs.length === 0 ? (
                  <div className="p-12 text-center">
                    <Activity className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-400">No background jobs</h4>
                    <p className="text-sm text-slate-300">Run a backup or migration to see system activity.</p>
                  </div>
              ) : (
                  jobs.map((job) => (
                    <div 
                        key={job.id} 
                        onClick={() => setSelectedJob(job)}
                        className="p-4 hover:bg-slate-50 cursor-pointer flex items-center justify-between group transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                job.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' :
                                job.status === 'RUNNING' ? 'bg-blue-50 text-blue-600' :
                                job.status === 'FAILED' ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-600'
                            }`}>
                                {job.status === 'RUNNING' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Settings className="w-4 h-4" />}
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm">{job.type.replace(/_/g, ' ')}</h4>
                                <p className="text-[11px] text-slate-400 font-medium">Started {format(new Date(job.createdAt), 'p')}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            {job.status === 'RUNNING' && (
                                <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-blue-500 transition-all duration-500" 
                                        style={{ width: `${job.progress}%` }}
                                    />
                                </div>
                            )}
                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                                job.status === 'COMPLETED' ? 'text-emerald-700 bg-emerald-50' :
                                job.status === 'RUNNING' ? 'text-blue-700 bg-blue-50' :
                                job.status === 'FAILED' ? 'text-rose-700 bg-rose-50' : 'text-slate-500 bg-slate-50'
                            }`}>
                                {job.status}
                            </span>
                        </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Log View Modal */}
      {selectedJob && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4" onClick={() => setSelectedJob(null)}>
              <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col border border-white/20 animate-in zoom-in-95 duration-200"
                onClick={e => e.stopPropagation()}
              >
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                            <Activity className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 tracking-tight">{selectedJob.type.replace(/_/g, ' ')} Logs</h3>
                            <p className="text-xs text-slate-500">Job ID: {selectedJob.id}</p>
                          </div>
                      </div>
                      <button onClick={() => setSelectedJob(null)} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                        <XCircle className="w-6 h-6 text-slate-400 hover:text-slate-600" />
                      </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                      <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                          {selectedJob.logs || "No detailed logs available for this job."}
                      </pre>
                  </div>
                  <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between">
                      <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 tracking-wider">
                          <div className="flex items-center gap-1">
                              <Plus className="w-3 h-3" /> Created: {format(new Date(selectedJob.createdAt), 'p')}
                          </div>
                          {selectedJob.completedAt && (
                              <div className="flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Completed: {format(new Date(selectedJob.completedAt), 'p')}
                              </div>
                          )}
                      </div>
                      <button 
                        onClick={() => setSelectedJob(null)}
                        className="bg-slate-900 hover:bg-black text-white px-6 py-2 rounded-xl text-xs font-black transition-all"
                      >
                          Close Viewer
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
