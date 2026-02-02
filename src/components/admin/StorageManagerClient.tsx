"use client";

import { useState, useTransition, useEffect, useCallback } from "react";
import { 
  HardDrive, 
  FolderOpen, 
  FileText, 
  Trash2, 
  RefreshCw, 
  Shield, 
  PieChart, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  ChevronLeft as ChevronLeftIcon,
  Loader2,
  Upload,
  AlertCircle
} from "lucide-react";
import { 
  getStorageStats,
  listStorageFiles,
  testStoragePermissions,
  deleteStorageFileAction,
  uploadTestFileAction,
  getStorageConfigs
} from "@/app/actions/admin/system-actions";
import { StorageConfig } from "./SystemSettingsClient";
import { format } from "date-fns";

interface StorageFile {
  name: string;
  isDirectory: boolean;
  size: number;
  modifiedAt: string | Date;
  path: string;
}

interface StorageStats {
  totalSize: number;
  fileCount: number;
  path: string;
  absolutePath: string;
}

interface StoragePermissions {
  readable: boolean;
  writeable: boolean;
  deletable: boolean;
  error: string | null;
}

export default function StorageManagerClient() {
  const [explorerState, setExplorerState] = useState({
    currentPath: "",
    files: [] as StorageFile[],
    stats: null as StorageStats | null,
    permissions: null as StoragePermissions | null,
    isLoading: true,
    activeProvider: "Local Disk"
  });
  const [, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const refreshStorage = useCallback(async () => {
    try {
      const [files, stats, perms, configs] = await Promise.all([
        listStorageFiles(explorerState.currentPath),
        getStorageStats(),
        testStoragePermissions(),
        getStorageConfigs()
      ]);
      
      const active = (configs as StorageConfig[]).find((c) => c.isActive);
      const providerName = active ? active.provider.replace(/_/g, ' ') : "Local Disk";

      setExplorerState(prev => ({
        ...prev,
        files,
        stats,
        permissions: perms,
        isLoading: false,
        activeProvider: providerName
      }));
    } catch (err) {
        console.error("Storage load error:", err);
        setExplorerState(prev => ({ ...prev, isLoading: false }));
    }
  }, [explorerState.currentPath]);

  useEffect(() => {
    refreshStorage();
  }, [refreshStorage]);

  const handleDeleteFile = (path: string) => {
    if (!confirm(`Permanently delete ${path}?`)) return;
    startTransition(async () => {
        const res = await deleteStorageFileAction(path);
        if (res.success) {
            refreshStorage();
            setMessage({ type: "success", text: "File deleted successfully." });
        } else {
            setMessage({ type: "error", text: "Delete failed: " + res.error });
        }
    });
  };

  const handleTestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
        const res = await uploadTestFileAction(formData);
        if (res.success) {
            setMessage({ type: "success", text: `Test upload successful! File saved.` });
            refreshStorage();
        } else {
            setMessage({ type: "error", text: "Upload failed: " + res.error });
        }
    });

    // Reset input
    e.target.value = "";
  };

  const navigateTo = (subPath: string) => {
    setExplorerState(prev => ({ ...prev, currentPath: subPath, isLoading: true }));
  };

  const goBack = () => {
    const parts = explorerState.currentPath.split('/').filter(Boolean);
    parts.pop();
    setExplorerState(prev => ({ ...prev, currentPath: parts.join('/'), isLoading: true }));
  };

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

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Stats & Diagnostics */}
        <div className="lg:col-span-1 space-y-6 animate-in slide-in-from-left duration-500">
            {/* Usage Card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm group hover:border-blue-200 transition-all duration-300">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner group-hover:scale-110 transition-transform duration-300">
                        <PieChart className="w-6 h-6" />
                    </div>
                    <h3 className="font-black text-slate-800 tracking-tight">{explorerState.activeProvider}</h3>
                </div>
                <div className="space-y-4">
                    <div>
                        <div className="text-4xl font-black text-slate-800 tracking-tighter mb-1">
                            {explorerState.stats ? (explorerState.stats.totalSize / 1024 / 1024).toFixed(2) : '0.00'} MB
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">Total {explorerState.activeProvider} usage</p>
                    </div>
                    <div className="pt-5 border-t border-slate-100">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500 font-bold tracking-tight">Active Objects</span>
                            <span className="font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs">
                                {explorerState.stats?.fileCount || 0}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Permissions Card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm group hover:border-blue-200 transition-all duration-300">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner group-hover:scale-110 transition-transform duration-300">
                        <Shield className="w-6 h-6" />
                    </div>
                    <h3 className="font-black text-slate-800 tracking-tight">Access Control</h3>
                </div>
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 transition-all">
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Read Access</span>
                        {explorerState.permissions?.readable ? <CheckCircle2 className="w-5 h-5 text-blue-500" /> : <XCircle className="w-5 h-5 text-rose-500" />}
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 transition-all">
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Write Access</span>
                        {explorerState.permissions?.writeable ? <CheckCircle2 className="w-5 h-5 text-blue-500" /> : <XCircle className="w-5 h-5 text-rose-500" />}
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 transition-all">
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Delete Access</span>
                        {explorerState.permissions?.deletable ? <CheckCircle2 className="w-5 h-5 text-blue-500" /> : <XCircle className="w-5 h-5 text-rose-500" />}
                    </div>
                </div>
                {explorerState.permissions?.error && (
                    <div className="mt-5 p-4 bg-rose-50 rounded-xl border border-rose-100 flex gap-3">
                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        <p className="text-[11px] text-rose-700 font-bold leading-relaxed">{explorerState.permissions.error}</p>
                    </div>
                )}
            </div>

            {/* Actions Card */}
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm group">
                <h3 className="font-black text-slate-800 text-lg mb-6 flex items-center gap-3 tracking-tight">
                    <RefreshCw className="w-5 h-5 text-blue-600 group-hover:rotate-180 transition-transform duration-700" />
                    Tools
                </h3>
                <div className="space-y-4">
                    <button 
                        onClick={() => {
                            setExplorerState(prev => ({ ...prev, isLoading: true }));
                            refreshStorage();
                        }}
                        disabled={explorerState.isLoading}
                        className="w-full flex items-center justify-center gap-3 py-3 bg-white border border-slate-200 hover:border-blue-300 hover:bg-white rounded-xl text-[13px] font-black tracking-tight transition-all disabled:opacity-50 active:scale-95 shadow-sm text-slate-700"
                    >
                        {explorerState.isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 text-blue-600" />}
                        Re-scan Storage
                    </button>
                    
                    <label className="w-full flex items-center justify-center gap-3 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-[13px] font-black tracking-tight transition-all cursor-pointer shadow-md shadow-blue-600/10 active:scale-95 text-white">
                        <Upload className="w-4 h-4" />
                        Test Upload
                        <input type="file" className="hidden" onChange={handleTestUpload} />
                    </label>
                </div>
            </div>
        </div>

        {/* Right Column: Explorer */}
        <div className="lg:col-span-3 animate-in slide-in-from-right duration-500">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[700px]">
                {/* Explorer Toolbar */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
                    <div className="flex items-center gap-5">
                        <button 
                            onClick={goBack}
                            disabled={!explorerState.currentPath}
                            className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-white text-slate-600 disabled:opacity-20 transition-all rounded-2xl shadow-sm hover:shadow-md ring-1 ring-slate-100 border-b-2 border-slate-200"
                        >
                            <ChevronLeftIcon className="w-6 h-6" />
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="p-1 px-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2">
                                <button 
                                    onClick={() => navigateTo("")}
                                    className="text-[13px] font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest"
                                >
                                    Root
                                </button>
                                {explorerState.currentPath.split('/').filter(Boolean).map((part, idx, arr) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <ChevronRight className="w-4 h-4 text-slate-300" />
                                        <button 
                                            onClick={() => navigateTo(arr.slice(0, idx+1).join('/'))}
                                            className="text-[13px] font-black text-slate-500 hover:text-blue-600 transition-colors max-w-[150px] truncate"
                                        >
                                            {part}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] bg-slate-50 px-4 py-2 rounded-full border border-slate-100 shadow-inner">
                        {explorerState.files.length} Resources Detected
                    </div>
                </div>

                {/* File Explorer List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {explorerState.isLoading ? (
                        <div className="h-[500px] flex flex-col items-center justify-center text-slate-300">
                            <div className="relative">
                                <Loader2 className="w-16 h-16 animate-spin text-blue-500 stroke-[3px]" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <HardDrive className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                            <span className="text-[11px] font-black uppercase tracking-[0.3em] mt-8 text-slate-400">Synchronizing Filesystem...</span>
                        </div>
                    ) : explorerState.files.length === 0 ? (
                        <div className="h-[500px] flex flex-col items-center justify-center text-slate-200">
                            <div className="w-32 h-32 rounded-full bg-slate-50 flex items-center justify-center mb-6 shadow-inner">
                                <FolderOpen className="w-16 h-16 text-slate-200 stroke-[1px]" />
                            </div>
                            <span className="text-sm font-black uppercase tracking-[0.2em] text-slate-300">Target directory is empty</span>
                            <p className="text-[11px] font-bold text-slate-400 mt-2">No files or subdirectories were found at this location.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-white/95 backdrop-blur-md z-10 border-b border-slate-100/50 shadow-sm shadow-slate-200/20">
                                <tr>
                                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Name</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Size</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Modified</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 px-4">
                                {explorerState.files.map((file) => (
                                    <tr key={file.path} className="group hover:bg-blue-50/40 transition-all duration-300">
                                        <td className="px-8 py-5">
                                            <div 
                                                className={`flex items-center gap-4 cursor-pointer transition-all ${file.isDirectory ? 'text-blue-700' : 'text-slate-700'}`}
                                                onClick={() => file.isDirectory ? navigateTo(file.path) : null}
                                            >
                                                <div className={`p-3 rounded-2xl transition-all ${
                                                    file.isDirectory 
                                                        ? 'bg-blue-100/50 text-blue-600 group-hover:bg-blue-200/50 shadow-sm' 
                                                        : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-500'
                                                }`}>
                                                    {file.isDirectory ? <FolderOpen className="w-5 h-5 fill-current" /> : <FileText className="w-5 h-5" />}
                                                </div>
                                                <span className="text-[15px] font-black tracking-tight group-hover:translate-x-1 transition-transform">{file.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl border tracking-widest shadow-sm ${
                                                file.isDirectory ? 'bg-blue-50 border-blue-100 text-blue-600 uppercase' : 'bg-slate-50 border-slate-100 text-slate-400 uppercase'
                                            }`}>
                                                {file.isDirectory ? 'Directory' : 'Object'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-sm font-black text-slate-400 text-center">
                                            {file.isDirectory ? 
                                                <span className="text-slate-200">--</span> : 
                                                <span className="bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">{(file.size / 1024).toFixed(1)} <span className="text-[10px] opacity-70">KB</span></span>
                                            }
                                        </td>
                                        <td className="px-8 py-5 text-[13px] font-bold text-slate-400">
                                            {format(new Date(file.modifiedAt), 'MMM d, p')}
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button 
                                                onClick={() => handleDeleteFile(file.path)}
                                                className="w-10 h-10 flex items-center justify-center bg-transparent group-hover:bg-rose-50 text-slate-200 group-hover:text-rose-500 rounded-xl transition-all opacity-0 group-hover:opacity-100 border border-transparent group-hover:border-rose-100 active:scale-90"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
