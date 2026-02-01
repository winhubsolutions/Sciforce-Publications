import prisma from "@/lib/prisma";
import { UserPlus } from "lucide-react";
import UserFilters from "@/components/admin/UserFilters";
import UserActions from "@/components/admin/UserActions";

interface UsersPageProps {
  searchParams: Promise<{
    q?: string;
    role?: string;
  }>;
}

export default async function SiteUsersPage({ searchParams }: UsersPageProps) {
  const { q, role } = await searchParams;

  const users = await prisma.user.findMany({
    where: {
      AND: [
        q ? {
          OR: [
            { fullName: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ]
        } : {},
        role === 'Site Admins' ? { isSiteAdmin: true } : {},
      ]
    },
    orderBy: { fullName: 'asc' },
    take: 50
  });

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Site Users</h2>
            <p className="text-sm text-slate-500 font-medium">Manage all registered accounts across the platform.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#007ab2] text-white px-5 py-2.5 rounded-md font-bold text-[11px] uppercase tracking-widest hover:bg-[#006a9b] transition-all shadow-md active:scale-95">
            <UserPlus className="w-4 h-4" />
            Merge Users
        </button>
      </div>

       <div className="bg-white border border-slate-200 shadow-sm rounded-lg">
        <UserFilters initialQ={q} initialRole={role} />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-500 text-[10px] font-black uppercase tracking-[0.15em]">
                  <tr>
                      <th className="px-6 py-4">Details</th>
                      <th className="px-6 py-4">Username / Email</th>
                      <th className="px-6 py-4">Affiliation</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-2">
                           <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">No matching users</p>
                           <p className="text-slate-300 text-xs">Try adjusting your search or filters</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/30 group transition-colors">
                          <td className="px-6 py-5">
                              <div className="font-bold text-[#007ab2] text-[14px] hover:underline cursor-pointer transition-all">{user.fullName}</div>
                              {user.isSiteAdmin && (
                                  <div className="mt-1.5 flex flex-wrap gap-1">
                                    <span className="inline-block bg-purple-50 text-purple-600 text-[9px] font-black px-2 py-0.5 rounded-sm border border-purple-100 uppercase tracking-widest">
                                        Site Admin
                                    </span>
                                  </div>
                              )}
                          </td>
                          <td className="px-6 py-5">
                              <div className="text-slate-600 font-semibold">{user.email}</div>
                              <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Username: {user.email.split('@')[0]}</div>
                          </td>
                           <td className="px-6 py-5">
                              <div className="text-slate-700 font-bold text-[13px] leading-snug">{user.affiliation || '—'}</div>
                              {user.country && <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mt-1">{user.country}</span>}
                          </td>
                          <td className="px-6 py-5 text-right">
                               <UserActions userId={user.id} userName={user.fullName} />
                          </td>
                      </tr>
                    ))
                  )}
              </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
