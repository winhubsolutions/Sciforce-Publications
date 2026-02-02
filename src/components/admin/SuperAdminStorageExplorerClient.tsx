"use client";

import StorageManagerClient from "@/components/admin/StorageManagerClient";

export default function SuperAdminStorageExplorerClient() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Storage Explorer</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">Direct access to the underlying filesystem and object storage buckets.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <StorageManagerClient />
      </div>
    </div>
  );
}
