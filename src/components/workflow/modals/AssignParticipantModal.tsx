"use client";

import { useState, useEffect } from "react";
import { X, Search } from "lucide-react";
import { Role, SubmissionStage } from "@prisma/client";
import { getPotentialParticipants, assignParticipant } from "@/app/actions/participant-actions";

interface AssignParticipantModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  journalId: string;
}

export default function AssignParticipantModal({ 
  isOpen, 
  onClose, 
  submissionId,
  journalId 
}: AssignParticipantModalProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>("EDITOR");
  const [selectedStage, setSelectedStage] = useState<SubmissionStage>("SUBMISSION");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  async function loadUsers() {
    const data = await getPotentialParticipants(journalId);
    setUsers(data);
  }

  async function handleAssign() {
    if (!selectedUserId) return;
    setIsLoading(true);
    try {
      await assignParticipant(submissionId, selectedUserId, selectedRole, selectedStage);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  if (!isOpen) return null;

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden rounded-sm">
        {/* Header */}
        <div className="bg-[#101c2a] text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-[14px] font-bold uppercase tracking-wider">Assign Participant</h2>
          <button onClick={onClose} className="hover:text-slate-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* User Selection */}
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-slate-700 uppercase tracking-tight">Select User</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by name or email..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:border-[#007ab2]"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="max-h-40 overflow-y-auto border border-slate-100 rounded-sm">
              {filteredUsers.map(user => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUserId(user.id)}
                  className={`w-full text-left px-4 py-2 text-[13px] border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors ${selectedUserId === user.id ? 'bg-blue-50 border-l-4 border-l-[#007ab2]' : ''}`}
                >
                  <div className="font-bold text-slate-800">{user.fullName}</div>
                  <div className="text-[11px] text-slate-500">{user.email}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Role Selection */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-slate-700 uppercase tracking-tight">Role</label>
              <select 
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as Role)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-[13px] focus:outline-none"
              >
                <option value="EDITOR">Editor</option>
                <option value="JOURNAL_MANAGER">Journal Manager</option>
                <option value="COPYEDITOR">Copyeditor</option>
                <option value="LAYOUT_EDITOR">Layout Editor</option>
                <option value="PROOFREADER">Proofreader</option>
                <option value="AUTHOR">Author</option>
              </select>
            </div>

            {/* Stage Selection */}
            <div className="space-y-2">
              <label className="text-[12px] font-bold text-slate-700 uppercase tracking-tight">Workflow Stage</label>
              <select 
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value as SubmissionStage)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-[13px] focus:outline-none"
              >
                <option value="SUBMISSION">Submission</option>
                <option value="REVIEW">Review</option>
                <option value="COPYEDITING">Copyediting</option>
                <option value="PRODUCTION">Production</option>
              </select>
            </div>
          </div>

          <div className="bg-blue-50/50 p-4 border border-blue-100 text-[12px] text-blue-800 italic">
            Note: This will grant the user access to the specified workflow stage. You can send them a notification after assignment.
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-[12px] font-bold text-slate-600 hover:text-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={!selectedUserId || isLoading}
            onClick={handleAssign}
            className={`ojs-btn ojs-btn-primary py-2 px-6 ${(!selectedUserId || isLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Assigning...' : 'Assign Participant'}
          </button>
        </div>
      </div>
    </div>
  );
}
