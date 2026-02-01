"use client";

import { useState } from "react";
import { assignUserRole, removeUserRole, searchUsers, inviteUser } from "@/app/actions/role-actions";
import { UserPlus, Search, Mail, Shield, Loader2, ChevronRight, ChevronDown, Check, X } from "lucide-react";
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

const ALL_ROLES: Role[] = ["EDITOR", "REVIEWER", "AUTHOR", "JOURNAL_MANAGER", "COPYEDITOR", "LAYOUT_EDITOR", "PROOFREADER"];

const formatRole = (role: string) => role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());

export default function UsersManager({ journalId, initialUsers }: UsersManagerProps) {
  const [userList] = useState(initialUsers);
  
  // Search/Filter State
  const [filterQuery, setFilterQuery] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  
  // Add User Panel State
  const [showAddUser, setShowAddUser] = useState(false);
  
  // Enrollment Search State
  const [enrollQuery, setEnrollQuery] = useState("");
  const [enrollResults, setEnrollResults] = useState<{ id: string, fullName: string, email: string }[]>([]);
  const [isEnrollSearching, setIsEnrollSearching] = useState(false);

  // Invite State
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRoles, setInviteRoles] = useState<Role[]>(["AUTHOR"]);

  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // Computed
  const filteredUsers = userList.filter(u => 
    u.fullName.toLowerCase().includes(filterQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(filterQuery.toLowerCase())
  );

  const handleEnrollSearch = async (val: string) => {
    setEnrollQuery(val);
    if (val.length < 2) {
      setEnrollResults([]);
      return;
    }
    setIsEnrollSearching(true);
    const results = await searchUsers(val);
    setEnrollResults(results);
    setIsEnrollSearching(false);
  };

  const handleInvite = async () => {
    setLoadingAction('invite');
    const res = await inviteUser(journalId, inviteEmail, inviteName, inviteRoles);
    if (res.success) {
        window.location.reload(); 
    } else {
        alert(res.error || "Failed to invite user");
    }
    setLoadingAction(null);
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

  return (
    <div className="space-y-6">
      
      {/* Action Toolbar */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-sm">
         <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-[#f5f8fa]">
            <h2 className="text-sm font-bold text-slate-800">Current Users</h2>
            <div className="flex gap-2">
               <button 
                  onClick={() => setShowFilter(!showFilter)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors border rounded-sm ${showFilter ? 'bg-slate-200 text-slate-800 border-slate-300' : 'bg-white text-[#007ab2] border-[#007ab2] hover:bg-[#007ab2] hover:text-white'}`}
               >
                  <Search className="w-3.5 h-3.5" /> Search
               </button>
               <button 
                  onClick={() => setShowAddUser(!showAddUser)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors border rounded-sm ${showAddUser ? 'bg-slate-200 text-slate-800 border-slate-300' : 'bg-[#007ab2] text-white border-[#007ab2] hover:bg-[#006a9b]'}`}
               >
                  <UserPlus className="w-3.5 h-3.5" /> Add User
               </button>
            </div>
         </div>

         {/* Filter Bar */}
         {showFilter && (
            <div className="p-4 border-b border-slate-200 bg-slate-50 animate-in slide-in-from-top-2 duration-200">
               <input 
                  autoFocus
                  placeholder="Filter users..."
                  className="ojs-input w-full max-w-md"
                  value={filterQuery}
                  onChange={e => setFilterQuery(e.target.value)}
               />
            </div>
         )}

         {/* Add User Panel */}
         {showAddUser && (
            <div className="p-6 border-b border-slate-200 bg-slate-50 animate-in slide-in-from-top-2 duration-200">
               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Enroll Existing User</h3>
               <div className="relative max-w-xl mb-6">
                  <input 
                     placeholder="Search by name or email..."
                     className="ojs-input pl-9"
                     value={enrollQuery}
                     onChange={e => handleEnrollSearch(e.target.value)}
                  />
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  {isEnrollSearching && <Loader2 className="absolute right-3 top-2.5 w-4 h-4 animate-spin text-[#007ab2]" />}
               </div>

               {/* Enrollment Results */}
               {enrollResults.length > 0 && (
                   <div className="bg-white border border-slate-200 rounded divide-y divide-slate-100 mb-6 max-h-48 overflow-y-auto">
                      {enrollResults.map(u => {
                          const existing = userList.find(ex => ex.id === u.id);
                          const userRoles = existing ? existing.roles : [];
                          return (
                              <div key={u.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                                  <div>
                                      <div className="font-bold text-xs text-slate-700">{u.fullName}</div>
                                      <div className="text-[10px] text-slate-500">{u.email}</div>
                                  </div>
                                  <div className="flex gap-1">
                                      {ALL_ROLES.map(role => {
                                          const hasRole = userRoles.some(r => r.role === role);
                                          return (
                                              <button
                                                  key={role}
                                                  onClick={() => toggleRole(u.id, role, hasRole)}
                                                  disabled={!!loadingAction}
                                                  className={`text-[9px] px-2 py-0.5 rounded border transition-colors ${
                                                      hasRole ? 'bg-[#007ab2] text-white border-[#007ab2]' : 'bg-white text-slate-400 border-slate-200 hover:border-[#007ab2]'
                                                  }`}
                                              >
                                                  {role.replace('_', ' ').substring(0, 3)}
                                              </button>
                                          )
                                      })}
                                  </div>
                              </div>
                          )
                      })}
                   </div>
               )}

               <div className="border-t border-slate-200 my-6"></div>

               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Create & Invite New User</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
                   <div>
                       <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Full Name</label>
                       <input className="ojs-input" value={inviteName} onChange={e => setInviteName(e.target.value)} />
                   </div>
                   <div>
                       <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Email</label>
                       <input className="ojs-input" type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} />
                   </div>
               </div>
               <div className="mt-4">
                   <label className="text-[10px] font-bold text-slate-500 uppercase mb-2 block">Roles</label>
                   <div className="flex flex-wrap gap-2">
                       {ALL_ROLES.map(role => (
                           <button
                               key={role}
                               onClick={() => setInviteRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])}
                               className={`text-[10px] font-bold px-3 py-1.5 rounded border flex items-center gap-1.5 transition-all ${
                                   inviteRoles.includes(role) 
                                   ? 'bg-[#007ab2] text-white border-[#007ab2] shadow-sm' 
                                   : 'bg-white text-slate-500 border-slate-200 hover:border-[#007ab2]'
                               }`}
                           >
                               {inviteRoles.includes(role) && <Check className="w-3 h-3" />}
                               {formatRole(role)}
                           </button>
                       ))}
                   </div>
               </div>
               <div className="mt-6 flex justify-end">
                   <button 
                       onClick={handleInvite}
                       disabled={!inviteEmail || !inviteName || loadingAction === 'invite'}
                       className="ojs-btn-primary px-6"
                   >
                       {loadingAction === 'invite' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Invite User'}
                   </button>
               </div>
            </div>
         )}

         {/* Users Table */}
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead className="bg-[#f5f8fa] text-[11px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="w-10 px-4 py-3"></th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Roles</th>
                    <th className="px-4 py-3">Email</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredUsers.map(user => (
                      <UserRow 
                        key={user.id} 
                        user={user} 
                        journalId={journalId}
                        loadingAction={loadingAction}
                        onToggleRole={toggleRole}
                      />
                  ))}
                  {filteredUsers.length === 0 && (
                      <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-xs italic">
                              No users found.
                          </td>
                      </tr>
                  )}
               </tbody>
            </table>
         </div>
         <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">
             {filteredUsers.length} Users
         </div>
      </div>
    </div>
  );
}

function UserRow({ 
    user, 
    journalId, 
    loadingAction, 
    onToggleRole 
}: { 
    user: UserWithJournalRoles, 
    journalId: string, 
    loadingAction: string | null, 
    onToggleRole: (uid: string, r: Role, has: boolean) => void 
}) {
    const [expanded, setExpanded] = useState(false);
    const rolesString = user.roles.map(r => formatRole(r.role)).join(', ');

    return (
        <>
            <tr className={`group transition-colors border-b border-slate-50 ${expanded ? 'bg-[#f0f3f5]' : 'hover:bg-slate-50'}`}>
                <td className="px-4 py-3 align-top">
                    <button 
                        onClick={() => setExpanded(!expanded)}
                        className="p-1 rounded hover:bg-slate-200 text-slate-500 hover:text-[#007ab2] transition-colors mt-0.5"
                    >
                        {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    </button>
                </td>
                <td className="px-4 py-3 align-top">
                    <div className="font-bold text-sm text-slate-800">{user.fullName}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-400 font-bold mt-0.5">
                        {/* Username placeholder or separate field */}
                        TS-User
                    </div>

                    {expanded && (
                         <div className="mt-3 flex flex-wrap gap-y-2 gap-x-4 text-[11px] font-bold animate-in fade-in slide-in-from-top-1 duration-200">
                            <button className="text-[#007ab2] hover:underline hover:text-[#005a8e] flex items-center gap-1">
                                Email
                            </button>
                            <button className="text-[#007ab2] hover:underline hover:text-[#005a8e]">
                                Edit User
                            </button>
                            <button className="text-[#d00a6c] hover:underline hover:text-[#a00854]">
                                Disable
                            </button>
                            <button className="text-[#d00a6c] hover:underline hover:text-[#a00854]">
                                Remove
                            </button>
                            <span className="text-slate-300">|</span>
                            <button className="text-[#007ab2] hover:underline hover:text-[#005a8e]">
                                Login As
                            </button>
                            <button className="text-[#007ab2] hover:underline hover:text-[#005a8e]">
                                Merge User
                            </button>
                         </div>
                    )}
                </td>
                <td className="px-4 py-3 align-top">
                    <span className="text-xs text-slate-700 leading-relaxed block max-w-xs">
                        {rolesString || <span className="text-slate-400 italic">No roles</span>}
                    </span>
                    
                    {expanded && (
                        <div className="mt-4 bg-white border border-slate-200 rounded p-3 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                             <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                Modify Roles
                             </h4>
                             <div className="grid grid-cols-2 gap-2">
                                {ALL_ROLES.map(role => {
                                    const hasRole = user.roles.some(r => r.role === role);
                                    const isLoading = loadingAction === `${user.id}-${role}`;
                                    
                                    return (
                                        <button
                                            key={role}
                                            onClick={() => onToggleRole(user.id, role, hasRole)}
                                            disabled={!!loadingAction}
                                            className={`
                                                flex items-center gap-2 px-2 py-1.5 rounded border text-[10px] font-bold transition-all text-left
                                                ${hasRole 
                                                    ? 'bg-[#007ab2] text-white border-[#007ab2]' 
                                                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-white'
                                                }
                                                ${isLoading ? 'opacity-70 cursor-wait' : ''}
                                            `}
                                        >
                                            {isLoading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : (hasRole && <Check className="w-2.5 h-2.5" />)}
                                            <span className={!hasRole && !isLoading ? 'pl-4.5' : ''}>
                                                 {formatRole(role)}
                                            </span>
                                        </button>
                                    );
                                })}
                             </div>
                        </div>
                    )}
                </td>
                <td className="px-4 py-3 align-top text-xs text-slate-600 font-mono">
                    {user.email}
                </td>
            </tr>
        </>
    );
}
