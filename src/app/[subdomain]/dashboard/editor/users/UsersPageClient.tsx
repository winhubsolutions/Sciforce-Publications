"use client";

import React, { useState } from 'react';
import UsersManager, { UserWithJournalRoles } from "@/components/settings/UsersManager";
import { Role } from "@prisma/client";
import { Check, X, Shield, Lock, Globe, Loader2 } from "lucide-react";
import { updateJournalAccessSettings } from "@/app/actions/settings-actions";

export default function UsersPageClient({ 
    journalId, 
    initialUsers,
    initialSettings
}: { 
    journalId: string, 
    initialUsers: UserWithJournalRoles[],
    initialSettings: any
}) {
    const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'access'>('users');

    return (
        <div>
            <div className="flex border-b border-slate-200 mb-6">
                <TabButton label="Users" id="users" activeTab={activeTab} onClick={setActiveTab} />
                <TabButton label="Roles" id="roles" activeTab={activeTab} onClick={setActiveTab} />
                <TabButton label="Site Access Options" id="access" activeTab={activeTab} onClick={setActiveTab} />
            </div>

            <div className="animate-in fade-in duration-300 slide-in-from-left-1">
                {activeTab === 'users' && <UsersManager journalId={journalId} initialUsers={initialUsers} />}
                {activeTab === 'roles' && <RolesList />}
                {activeTab === 'access' && <SiteAccessOptions journalId={journalId} settings={initialSettings} />}
            </div>
        </div>
    );
}

function TabButton({ label, id, activeTab, onClick }: { label: string, id: any, activeTab: any, onClick: any }) {
    const isActive = activeTab === id;
    return (
        <button
            onClick={() => onClick(id)}
            className={`px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all border-b-2 ${
                isActive 
                ? 'border-[#007ab2] text-[#007ab2] bg-slate-50' 
                : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
        >
            {label}
        </button>
    );
}

function RolesList() {
    const roles = [
        { name: "Journal Manager", perm: "Journal Manager", stages: [true, true, true, true] },
        { name: "Journal Editor", perm: "Journal Manager", stages: [true, true, true, true] },
        { name: "Section Editor", perm: "Section Editor", stages: [true, true, true, true] },
        { name: "Guest Editor", perm: "Section Editor", stages: [true, true, true, true] },
        { name: "Copyeditor", perm: "Assistant", stages: [false, false, true, false] },
        { name: "Layout Editor", perm: "Assistant", stages: [false, false, false, true] },
        { name: "Proofreader", perm: "Assistant", stages: [false, false, false, true] },
        { name: "Reviewer", perm: "Reviewer", stages: [false, true, false, false] },
        { name: "Author", perm: "Author", stages: [true, true, true, true] }, // Simplify
        { name: "Reader", perm: "Reader", stages: [false, false, false, false] },
    ];

    return (
        <div className="bg-white border border-slate-200 shadow-sm rounded-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-[#f5f8fa] flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800">Current Roles</h3>
                <div className="flex gap-2">
                     <button className="text-xs font-bold uppercase tracking-wide text-[#007ab2] border border-[#007ab2] px-3 py-1.5 rounded hover:bg-[#007ab2] hover:text-white transition-colors">
                        Create New Role
                     </button>
                </div>
            </div>
            <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wide">
                    <tr>
                        <th className="px-4 py-3">Role Name</th>
                        <th className="px-4 py-3">Permission Level</th>
                        <th className="px-4 py-3 text-center">Submission</th>
                        <th className="px-4 py-3 text-center">Review</th>
                        <th className="px-4 py-3 text-center">Copyediting</th>
                        <th className="px-4 py-3 text-center">Production</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {roles.map((r, i) => (
                        <tr key={r.name} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 font-bold text-slate-700 flex items-center gap-2">
                                <Shield className="w-3 h-3 text-slate-400" />
                                {r.name}
                            </td>
                            <td className="px-4 py-3 text-slate-500">{r.perm}</td>
                            {r.stages.map((en, idx) => (
                                <td key={idx} className="px-4 py-3 text-center">
                                    <div className={`w-4 h-4 mx-auto rounded border flex items-center justify-center ${en ? 'bg-[#007ab2] border-[#007ab2]' : 'bg-slate-100 border-slate-200'}`}>
                                        {en && <Check className="w-3 h-3 text-white" />}
                                    </div>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="px-4 py-3 bg-slate-50 text-xs text-slate-400 text-center italic border-t border-slate-200">
                Role configurations are currently managed by system administrators.
            </div>
        </div>
    );
}

function SiteAccessOptions({ journalId, settings }: { journalId: string, settings: any }) {
    const defaultAccess = settings?.access || {
        restrictSiteAccess: false,
        restrictArticleAccess: false,
        registrationMode: 'manager' // 'visitor' | 'manager'
    };
    const [accessData, setAccessData] = useState(defaultAccess);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        await updateJournalAccessSettings(journalId, accessData);
        setSaving(false);
    };

    return (
        <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-8 space-y-8">
            <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest border-b border-slate-100 pb-2">Site Access</h3>
                <label className="flex items-start gap-3 cursor-pointer group">
                    <input 
                        type="checkbox" 
                        checked={accessData.restrictSiteAccess}
                        onChange={e => setAccessData({ ...accessData, restrictSiteAccess: e.target.checked })}
                        className="mt-0.5 w-4 h-4 text-[#007ab2] border-slate-300 rounded focus:ring-[#007ab2]" 
                    />
                    <div className="text-sm text-slate-600 group-hover:text-slate-800">
                        <span className="font-bold block mb-0.5">Users must be registered and log in to view the journal site.</span>
                        <span className="text-xs text-slate-400">If checked, the entire site will be private.</span>
                    </div>
                </label>
            </section>

            <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest border-b border-slate-100 pb-2">User Registration</h3>
                <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                            type="radio" 
                            name="reg" 
                            checked={accessData.registrationMode === 'visitor'}
                            onChange={() => setAccessData({ ...accessData, registrationMode: 'visitor' })}
                            className="w-4 h-4 text-[#007ab2] border-slate-300 focus:ring-[#007ab2]" 
                        />
                        <span className="text-sm text-slate-600 font-bold">Visitors can register a user account with the journal.</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input 
                            type="radio" 
                            name="reg" 
                            checked={accessData.registrationMode === 'manager'}
                            onChange={() => setAccessData({ ...accessData, registrationMode: 'manager' })}
                            className="w-4 h-4 text-[#007ab2] border-slate-300 focus:ring-[#007ab2]" 
                        />
                        <div className="text-sm text-slate-600">
                             <span className="font-bold">The Journal Manager will register all user accounts.</span>
                             <p className="text-xs text-slate-400 mt-0.5">Editors or Section Editors may register user accounts for reviewers.</p>
                        </div>
                    </label>
                </div>
            </section>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="ojs-btn-primary px-6 flex items-center gap-2"
                >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save
                </button>
            </div>
        </div>
    );
}
