import prisma from "@/lib/prisma";
import Link from "next/link";
import { Search, MoreHorizontal, UserPlus } from "lucide-react";

export default async function SiteUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { fullName: 'asc' },
    take: 50
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Site Users</h2>
            <p className="text-sm text-slate-500">Manage all registered accounts across the platform.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#007ab2] text-white px-4 py-2 rounded-sm font-medium hover:bg-[#006a9b] transition-colors">
            <UserPlus className="w-4 h-4" />
            Merge Users
        </button>
      </div>

       <div className="bg-white border border-slate-200 shadow-sm rounded-sm overflow-hidden">
        {/* Filter Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-4">
             <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input type="text" placeholder="Search users by name or email..." className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-sm text-sm focus:border-blue-500 outline-none" />
             </div>
             <select className="border border-slate-300 rounded-sm px-3 py-2 text-sm text-slate-600 outline-none bg-white">
                 <option>All Roles</option>
                 <option>Site Admins</option>
                 <option>Readers</option>
             </select>
        </div>

        <table className="w-full text-left text-sm">
            <thead className="bg-white border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <tr>
                    <th className="px-6 py-3">Details</th>
                    <th className="px-6 py-3">Username / Email</th>
                    <th className="px-6 py-3">Affiliation</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50 group transition-colors">
                        <td className="px-6 py-4">
                            <div className="font-bold text-[#007ab2]">{user.fullName}</div>
                            {/* @ts-ignore */}
                            {user.isSiteAdmin && (
                                <span className="inline-block mt-1 bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                                    Site Admin
                                </span>
                            )}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                            {user.email}
                        </td>
                         <td className="px-6 py-4 text-slate-600">
                            {user.affiliation || '—'}
                            {user.country && <span className="text-xs text-slate-400 block">{user.country}</span>}
                        </td>
                        <td className="px-6 py-4 text-right">
                             <button className="text-slate-400 hover:text-[#007ab2]">
                                <MoreHorizontal className="w-5 h-5" />
                             </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
}
