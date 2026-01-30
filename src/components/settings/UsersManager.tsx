"use client";

import { useState } from "react";
import { assignUserRole, removeUserRole, searchUsers } from "@/app/actions/role-actions";
import { UserPlus, Search, Mail, Shield, Loader2 } from "lucide-react";
import { Role } from "@prisma/client";

export interface UserWithJournalRoles {
  id: string;
  fullName: string;
  email: string;
  roles: { role: Role }[];
}

interface UsersManagerProps {
  journalId: string;
  initialUsers: UserWithJournalRoles[];
}

export default function UsersManager({ journalId, initialUsers }: UsersManagerProps) {
  const [userList] = useState(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ id: string, fullName: string, email: string }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const handleSearch = async (val: string) => {
    setSearchQuery(val);
    if (val.length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const results = await searchUsers(val);
    setSearchResults(results);
    setIsSearching(false);
  };

  const toggleRole = async (userId: string, role: Role, currentHasRole: boolean) => {
    setLoadingAction(`${userId}-${role}`);
    let res;
    if (currentHasRole) {
      res = await removeUserRole(journalId, userId, role);
    } else {
      res = await assignUserRole(journalId, userId, role);
    }

    if (res.success) {
      window.location.reload(); 
    } else {
      alert(res.error);
    }
    setLoadingAction(null);
  };

  const allRoles: Role[] = ["EDITOR", "REVIEWER", "AUTHOR"];

  return (
    <div className="space-y-6">
      <div className="ojs-box bg-white overflow-hidden">
        <div className="ojs-box-header flex justify-between items-center">
            <span>ENROLLED USERS</span>
            <div className="flex items-center gap-2 text-[#007ab2]">
               <UsersIcon className="w-3.5 h-3.5" />
               <span className="text-[10px] font-black">{userList.length} TOTAL</span>
            </div>
        </div>
        
        <div className="divide-y divide-slate-100">
            {userList.map(user => (
                <div key={user.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-all border-l-2 border-l-transparent hover:border-l-[#007ab2]">
                    <div className="flex items-center gap-4">
                        <div className="w-9 h-9 bg-white border border-slate-200 flex items-center justify-center text-slate-400 font-black text-xs uppercase">
                            {user.fullName.charAt(0)}
                        </div>
                        <div>
                            <div className="text-xs font-black text-slate-800 uppercase tracking-tight">{user.fullName}</div>
                            <div className="text-[10px] text-[#007ab2] font-bold flex items-center gap-1">
                                <Mail className="w-2.5 h-2.5" /> {user.email}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {allRoles.map(role => {
                            const hasRole = user.roles.some(r => r.role === role);
                            const isLoading = loadingAction === `${user.id}-${role}`;
                            return (
                                <button
                                    key={role}
                                    onClick={() => toggleRole(user.id, role, hasRole)}
                                    disabled={!!loadingAction}
                                    className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 border transition-all flex items-center gap-1.5 ${
                                        hasRole 
                                            ? "bg-[#007ab2] text-white border-[#007ab2] shadow-sm shadow-[#007ab2]/20" 
                                            : "bg-white text-slate-400 border-slate-200 hover:text-slate-600 hover:border-slate-300"
                                    }`}
                                >
                                    {isLoading ? (
                                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                    ) : hasRole ? (
                                        <Shield className="w-2.5 h-2.5" />
                                    ) : (
                                        <UserPlus className="w-2.5 h-2.5 opacity-30" />
                                    )}
                                    {role}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Industrial Enrollment UI */}
      <div className="ojs-box bg-white overflow-hidden shadow-sm">
        <div className="ojs-box-header bg-slate-50 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#007ab2]" />
            <span>ENROLLMENT SEARCH</span>
        </div>
        <div className="p-6 bg-slate-50/30">
            <div className="relative mb-6">
                <input 
                    type="text"
                    placeholder="FIND USER BY NAME OR EMAIL..."
                    className="ojs-input pl-10 h-11 text-[10px] font-black uppercase tracking-widest"
                    value={searchQuery}
                    onChange={e => handleSearch(e.target.value)}
                />
                <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-300" />
                {isSearching && <Loader2 className="absolute right-3 top-3.5 w-4 h-4 text-[#007ab2] animate-spin" />}
            </div>

            {searchResults.length > 0 && (
                <div className="ojs-box bg-white divide-y divide-slate-100">
                    {searchResults.map(user => {
                        const isAlreadyEnrolled = userList.some(u => u.id === user.id);
                        if (isAlreadyEnrolled) return null; 
                        return (
                            <div key={user.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                                <div>
                                    <div className="text-[11px] font-black text-slate-800 uppercase">{user.fullName}</div>
                                    <div className="text-[10px] font-bold text-[#007ab2]">{user.email}</div>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => toggleRole(user.id, "AUTHOR", false)}
                                        className="ojs-btn ojs-btn-secondary px-3 py-1 text-[9px]"
                                    >
                                        Enroll AUTHOR
                                    </button>
                                    <button 
                                        onClick={() => toggleRole(user.id, "REVIEWER", false)}
                                        className="ojs-btn ojs-btn-primary px-3 py-1 text-[9px]"
                                    >
                                        Enroll REVIEWER
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {searchQuery.length >= 2 && searchResults.length === 0 && !isSearching && (
                <div className="text-center py-10 text-slate-400 text-[11px] font-black uppercase tracking-widest italic border-2 border-dashed border-slate-100">
                    User directory synchronized. No matching records found.
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}
