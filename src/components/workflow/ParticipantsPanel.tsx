"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronDown } from "lucide-react";
import { getSubmissionParticipants, removeParticipant } from "@/app/actions/participant-actions";
import AssignParticipantModal from "./modals/AssignParticipantModal";
import NotifyParticipantModal from "./modals/NotifyParticipantModal";

interface Participant {
  id: string; // assignmentId
  userId: string;
  name: string;
  role: string;
  email?: string;
  stageId?: string;
}

interface ParticipantsPanelProps {
  submissionId: string;
  journalId: string;
}

const ROLE_GROUPS = [
  "Journal editor",
  "Section editor",
  "Author",
  "Reviewer",
  "Production editor"
];

export default function ParticipantsPanel({ submissionId, journalId }: ParticipantsPanelProps) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [expandedParticipants, setExpandedParticipants] = useState<Set<string>>(new Set());
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);

  const loadParticipants = useCallback(async () => {
    try {
      const data = await getSubmissionParticipants(submissionId);
      setParticipants(data);
    } catch (err) {
      console.error(err);
    } finally {
      // Done loading
    }
  }, [submissionId]);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  const toggleParticipant = (id: string) => {
    const newExpanded = new Set(expandedParticipants);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedParticipants(newExpanded);
  };

  const handleRemove = async (assignmentId: string) => {
    if (confirm("Are you sure you want to remove this participant?")) {
      await removeParticipant(assignmentId, submissionId);
      loadParticipants();
    }
  };

  return (
    <div className="ojs-box">
      <div className="ojs-box-header">
        <span>Participants</span>
        <button 
          onClick={() => setIsAssignModalOpen(true)}
          className="ojs-btn-link text-[11px] uppercase tracking-wider"
        >
          + Assign
        </button>
      </div>
      <div className="py-2">
        {ROLE_GROUPS.map((roleGroup) => {
          const groupParticipants = participants.filter(p => {
            if (roleGroup === "Journal editor") return p.role === "EDITOR" || p.role === "JOURNAL_MANAGER";
            if (roleGroup === "Section editor") return p.role === "SECTION_EDITOR";
            if (roleGroup === "Author") return p.role === "AUTHOR";
            if (roleGroup === "Reviewer") return p.role === "REVIEWER";
            if (roleGroup === "Production editor") return p.role === "PRODUCTION_EDITOR" || p.role === "LAYOUT_EDITOR";
            return false;
          });
          
          return (
            <div key={roleGroup} className="mb-2 last:mb-0">
              <div className="px-5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-tighter leading-tight bg-slate-50/50">{roleGroup}</div>
              <div className="space-y-0 text-[13px]">
                {groupParticipants.length === 0 ? (
                  <div className="px-8 py-2 text-[12px] text-slate-400 italic">None assigned</div>
                ) : (
                  groupParticipants.map((participant) => {
                    const isExpanded = expandedParticipants.has(participant.id);
                    return (
                      <div key={participant.id}>
                        <button
                          onClick={() => toggleParticipant(participant.id)}
                          className="w-full text-left px-5 py-2 flex items-center justify-between group hover:bg-slate-50 transition-all"
                        >
                           <span className="text-slate-700 font-semibold group-hover:text-[var(--ojs-primary)]">{participant.name}</span>
                           <ChevronDown className={`w-3.5 h-3.5 text-slate-300 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                        {isExpanded && (
                           <div className="px-5 pb-3 pt-1 flex gap-3 text-[10px] font-bold uppercase tracking-tight">
                              <button className="text-[var(--ojs-primary)] hover:underline" onClick={() => {
                                 setSelectedParticipant(participant);
                                 setIsAssignModalOpen(true);
                              }}>Edit</button>
                              <div className="w-px h-3 bg-slate-200" />
                              <button 
                                className="text-pink-600 hover:underline"
                                onClick={() => handleRemove(participant.id)}
                              >Remove</button>
                              <div className="w-px h-3 bg-slate-200" />
                              <button 
                                className="text-[var(--ojs-primary)] hover:underline"
                                onClick={() => {
                                  setSelectedParticipant(participant);
                                  setIsNotifyModalOpen(true);
                                }}
                              >Notify</button>
                           </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <AssignParticipantModal 
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          loadParticipants();
        }}
        submissionId={submissionId}
        journalId={journalId}
      />

      <NotifyParticipantModal 
        isOpen={isNotifyModalOpen}
        onClose={() => setIsNotifyModalOpen(false)}
        submissionId={submissionId}
        participant={selectedParticipant}
      />
    </div>
  );
}
