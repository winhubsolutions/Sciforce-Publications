"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { notifyParticipant } from "@/app/actions/participant-actions";

interface NotifyParticipantModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  participant: {
    id: string;
    name: string;
    email?: string;
  } | null;
}

export default function NotifyParticipantModal({ 
  isOpen, 
  onClose, 
  submissionId,
  participant 
}: NotifyParticipantModalProps) {
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen || !participant) return null;

  async function handleSend() {
    setIsLoading(true);
    try {
      await notifyParticipant(participant!.id, submissionId, `${subject}\n\n${message}`);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden rounded-sm">
        {/* Header */}
        <div className="bg-[#101c2a] text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-[14px] font-bold uppercase tracking-wider">Send Notification</h2>
          <button onClick={onClose} className="hover:text-slate-300 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">To</span>
            <span className="text-[13px] font-medium text-slate-800">{participant.name} &lt;{participant.email}&gt;</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[12px] font-bold text-slate-700 uppercase">Subject</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:border-[#007ab2]"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject of the notification..."
              />
            </div>

            <div className="space-y-1">
              <label className="text-[12px] font-bold text-slate-700 uppercase">Message</label>
              <textarea 
                rows={6}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:border-[#007ab2] resize-none"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
              />
            </div>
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
            disabled={!message || !subject || isLoading}
            onClick={handleSend}
            className={`ojs-btn ojs-btn-primary py-2 px-6 ${(!message || !subject || isLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Sending...' : 'Send Notification'}
          </button>
        </div>
      </div>
    </div>
  );
}
