"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export default function UserFilters({ initialQ, initialRole }: { initialQ?: string, initialRole?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleSearch = (q: string) => {
    const params = new URLSearchParams(searchParams);
    if (q) {
      params.set("q", q);
    } else {
      params.delete("q");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleRoleChange = (role: string) => {
    const params = new URLSearchParams(searchParams);
    if (role && role !== "All Roles") {
      params.set("role", role);
    } else {
      params.delete("role");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-4">
      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search users by name or email..." 
          defaultValue={initialQ}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-sm text-sm focus:border-[#007ab2] outline-none transition-all focus:ring-2 focus:ring-[#007ab2]/10" 
        />
      </div>
      <select 
        defaultValue={initialRole || "All Roles"}
        onChange={(e) => handleRoleChange(e.target.value)}
        className="border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-600 outline-none bg-white cursor-pointer hover:border-slate-400 transition-colors"
      >
        <option>All Roles</option>
        <option>Site Admins</option>
        <option>Readers</option>
      </select>
    </div>
  );
}
