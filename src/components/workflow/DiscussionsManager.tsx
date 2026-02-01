"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, X, FileText, UploadCloud, MessageSquare, Search, PlusCircle, CheckCircle2 } from "lucide-react";
import { createDiscussion, addDiscussionMessage, getSubmissionDiscussions, getSubmissionParticipants, closeDiscussion } from "@/app/actions/discussion-actions";
import { format } from "date-fns";

interface Discussion {
  id: string;
  subject: string;
  stage: string;
  isClosed: boolean;
  createdAt: Date;
  messages: DiscussionMessage[];
  participants: { user: { id: string; fullName: string; email: string } }[];
}

interface DiscussionMessage {
  id: string;
  userId: string;
  message: string;
  attachments: string[];
  createdAt: Date;
  user: { id: string; fullName: string; email: string };
}

interface Participant {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

interface DiscussionsManagerProps {
  submissionId: string;
  currentUserId: string;
  stage?: string;
  title?: string;
}

export default function DiscussionsManager({ submissionId, currentUserId, stage = "SUBMISSION", title }: DiscussionsManagerProps) {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [expandedDiscussions, setExpandedDiscussions] = useState<Set<string>>(new Set());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isSelectFilesModalOpen, setIsSelectFilesModalOpen] = useState(false);
  const [submissionFiles, setSubmissionFiles] = useState<any[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllStages, setShowAllStages] = useState(false);

  const [newDiscussion, setNewDiscussion] = useState({
    subject: "",
    message: "",
    selectedParticipants: new Set<string>()
  });

  const [replyMessage, setReplyMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  useEffect(() => {
    loadDiscussions();
    loadParticipants();
    loadSubmissionFiles();
  }, [submissionId, stage]);

  const loadDiscussions = async () => {
    try {
      const data = await getSubmissionDiscussions(submissionId, stage);
      setDiscussions(data as Discussion[]); // Fixed any
    } catch (err) {
      console.error("Error loading discussions:", err);
    }
  };

  const loadParticipants = async () => {
    try {
      const data = await getSubmissionParticipants(submissionId);
      setParticipants(data as Participant[]); // Fixed any
    } catch (err) {
      console.error("Error loading participants:", err);
    }
  };

  const loadSubmissionFiles = async () => {
    try {
      const response = await fetch(`/api/submission/${submissionId}/files`);
      if (response.ok) {
        const data = await response.json();
        setSubmissionFiles(data);
      }
    } catch (err) {
      console.error("Error loading submission files:", err);
    }
  };

  const toggleDiscussion = (id: string) => {
    const newExpanded = new Set(expandedDiscussions);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedDiscussions(newExpanded);
  };

  const handleCreateDiscussion = async () => {
    if (!newDiscussion.subject || !newDiscussion.message || newDiscussion.selectedParticipants.size === 0) {
      alert("Please fill in all fields and select at least one participant");
      return;
    }

    setLoading(true);
    try {
      await createDiscussion(submissionId, {
        subject: newDiscussion.subject,
        message: newDiscussion.message,
        participantIds: Array.from(newDiscussion.selectedParticipants),
        stage
      });

      setIsAddModalOpen(false);
      setNewDiscussion({ subject: "", message: "", selectedParticipants: new Set() });
      await loadDiscussions();
    } catch (err) {
      alert("Error creating discussion");
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (discussionId: string) => {
    if (!replyMessage.trim()) return;

    setLoading(true);
    try {
      await addDiscussionMessage(discussionId, {
        userId: currentUserId,
        message: replyMessage
      });

      setReplyMessage("");
      setReplyingTo(null);
      await loadDiscussions();
    } catch (err) {
      alert("Error sending reply");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDiscussion = async (discussionId: string) => {
    if (!confirm("Close this discussion?")) return;

    setLoading(true);
    try {
      await closeDiscussion(discussionId);
      await loadDiscussions();
    } catch (err) {
      alert("Error closing discussion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ojs-box mb-10 overflow-hidden">
      <div className="flex justify-between items-center px-4 py-2 border-b border-[#ddd]">
        <span className="text-[14px] font-bold text-[#333]">{title || "Discussions"}</span>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="ojs-btn-link"
        >
          Add discussion
        </button>
      </div>

      {discussions.length === 0 ? (
        <div className="empty-state border-none bg-transparent py-10">
          <MessageSquare className="empty-state-icon" />
          <p className="empty-state-text">No discussions recorded.</p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="ojs-btn-link mt-2"
          >
            + Add discussion
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="ojs-table">
            <thead>
              <tr>
                <th className="w-[50%]">Subject</th>
                <th>From</th>
                <th className="text-center">Replies</th>
                <th className="text-center">Closed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {discussions.map(discussion => (
                <React.Fragment key={discussion.id}>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => toggleDiscussion(discussion.id)}
                        className="flex items-center gap-3 text-[13px] text-slate-800 hover:text-[var(--ojs-primary)] font-bold transition-colors"
                      >
                        <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-transform ${expandedDiscussions.has(discussion.id) ? 'rotate-90 text-[var(--ojs-primary)]' : ''}`} />
                        {discussion.subject}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                       <div className="text-[12px] font-semibold text-slate-700">{discussion.messages[0]?.user.fullName || '-'}</div>
                       <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{format(new Date(discussion.createdAt), 'MMM d, yyyy')}</div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                        {discussion.messages.length - 1}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex justify-center">
                        {discussion.isClosed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-slate-200" onClick={() => handleCloseDiscussion(discussion.id)} />
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedDiscussions.has(discussion.id) && (
                    <tr>
                      <td colSpan={4} className="bg-slate-50/30 border-b border-slate-100 p-0">
                        <div className="p-6 space-y-6">
                          {/* Messages */}
                          <div className="space-y-4">
                            {discussion.messages.map(msg => (
                              <div key={msg.id} className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
                                <div className="flex justify-between items-center mb-3">
                                  <div className="text-[11px] font-bold text-slate-800 flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-full bg-[var(--ojs-primary-light)] text-[var(--ojs-primary)] flex items-center justify-center text-[10px]">
                                      {msg.user.fullName.charAt(0)}
                                    </div>
                                    {msg.user.fullName}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                    {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                                  </div>
                                </div>
                                <div className="text-[13px] text-slate-600 whitespace-pre-wrap leading-relaxed px-1">{msg.message}</div>
                              </div>
                            ))}
                          </div>

                          {/* Reply Form */}
                          {!discussion.isClosed && (
                            <div className="space-y-3">
                              <textarea
                                className="ojs-input w-full min-h-[120px]"
                                placeholder="Type your reply..."
                                value={replyingTo === discussion.id ? replyMessage : ""}
                                onChange={(e) => {
                                  setReplyMessage(e.target.value);
                                  setReplyingTo(discussion.id);
                                }}
                              />
                              <div className="flex justify-end">
                                <button
                                  onClick={() => handleReply(discussion.id)}
                                  disabled={loading || !replyMessage.trim()}
                                  className="ojs-btn ojs-btn-primary"
                                >
                                  {loading ? 'Sending...' : 'Post Message'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Discussion Modal (OJS Style) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-[#000]/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl flex flex-col shadow-2xl rounded-sm max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#ddd]">
              <h2 className="text-[16px] font-normal text-[#101c2a]">Add discussion</h2>
              <button 
                onClick={() => setIsAddModalOpen(false)} 
                className="text-[#666] hover:text-[#101c2a] transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {/* Participants Selection */}
              <div className="space-y-2">
                <label className="text-[14px] font-bold text-[#333]">Participants</label>
                <div className="border border-[#ddd] p-4 space-y-2 bg-white max-h-48 overflow-y-auto">
                  {participants.map(p => (
                    <label key={p.id} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="rounded-none border-[#ccc] text-[#007ab2] w-4 h-4"
                        checked={newDiscussion.selectedParticipants.has(p.id)}
                        onChange={(e) => {
                          const newSelected = new Set(newDiscussion.selectedParticipants);
                          if (e.target.checked) {
                            newSelected.add(p.id);
                          } else {
                            newSelected.delete(p.id);
                          }
                          setNewDiscussion({ ...newDiscussion, selectedParticipants: newSelected });
                        }}
                      />
                      <span className="text-[13px] text-[#333]">
                        {p.fullName}, <span className="text-[#333]">{p.role === 'EDITOR' ? 'Journal editor' : p.role}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Predefined Messages Dropdown */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[14px] font-bold text-[#333]">Choose a predefined message to use, or fill out the form below.</label>
                <select className="w-full px-3 py-2 border border-[#ddd] text-[13px] focus:outline-none focus:border-[#007ab2] bg-white">
                  <option value=""></option>
                </select>
              </div>

              {/* Subject */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[14px] font-bold text-[#333]">Subject <span className="text-[#ca0c86]">*</span></label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-[#ddd] text-[13px] focus:outline-none focus:border-[#007ab2]"
                  value={newDiscussion.subject}
                  onChange={(e) => setNewDiscussion({ ...newDiscussion, subject: e.target.value })}
                />
              </div>

              {/* Message */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[14px] font-bold text-[#333]">Message <span className="text-[#ca0c86]">*</span></label>
                {/* Rich Text Toolbar Mockup */}
                <div className="border border-[#ddd] rounded-t-sm bg-[#fcfcfc] px-3 py-2 flex gap-4 border-b-0">
                  <div className="flex gap-2 text-[#666]">
                     <button className="hover:text-[#007ab2]"><span className="font-bold underline">B</span></button>
                     <button className="hover:text-[#007ab2] font-serif italic">I</button>
                     <button className="hover:text-[#007ab2] underline italic">U</button>
                  </div>
                  <div className="w-[1px] bg-[#ddd] mx-1" />
                  <div className="flex gap-2 text-[#666]">
                     <button className="hover:text-[#007ab2]">🔗</button>
                     <button className="hover:text-[#007ab2]">🖼️</button>
                  </div>
                </div>
                <textarea
                  className="w-full px-3 py-3 border border-[#ddd] min-h-[160px] text-[13px] focus:outline-none focus:border-[#007ab2]"
                  value={newDiscussion.message}
                  onChange={(e) => setNewDiscussion({ ...newDiscussion, message: e.target.value })}
                />
              </div>

              {/* Attached Files Section */}
              <div className="pt-4 space-y-4">
                 <div className="flex justify-between items-center">
                    <span className="text-[14px] font-bold text-[#333]">Attached Files</span>
                    <div className="flex gap-1">
                       <button 
                          className="px-3 py-1 bg-white border border-[#ddd] text-[12px] font-bold text-[#007ab2] hover:bg-[#f8f8f8]"
                          onClick={() => setSearchQuery(searchQuery ? "" : " ")}
                          title="Toggle search"
                       >
                          Search
                       </button>
                       <label className="px-3 py-1 bg-white border border-[#ddd] text-[12px] font-bold text-[#007ab2] hover:bg-[#f8f8f8] cursor-pointer">
                          Upload File
                          <input 
                             type="file" 
                             className="hidden" 
                             multiple
                             onChange={(e) => {
                                if (e.target.files) {
                                   setAttachedFiles([...attachedFiles, ...Array.from(e.target.files)]);
                                }
                             }}
                          />
                       </label>
                       <button 
                          className="px-3 py-1 bg-white border border-[#ddd] text-[12px] font-bold text-[#007ab2] hover:bg-[#f8f8f8]"
                          onClick={() => setIsSelectFilesModalOpen(true)}
                          title="Select from submission files"
                       >
                          Select Files
                       </button>
                    </div>
                 </div>

                 {/* Search Interface */}
                 {searchQuery.trim() && (
                    <div className="flex gap-2 items-center">
                       <input 
                          type="text"
                          placeholder="Search files..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="flex-1 px-3 py-1.5 border border-[#ddd] text-[13px] focus:outline-none focus:border-[#007ab2]"
                       />
                       <select className="px-3 py-1.5 border border-[#ddd] text-[13px] focus:outline-none">
                          <option>Name</option>
                          <option>Type</option>
                          <option>Date</option>
                       </select>
                       <button 
                          onClick={() => {/* Search functionality */}}
                          className="px-4 py-1.5 bg-white border border-[#ddd] text-[13px] font-bold text-[#007ab2] hover:bg-[#f8f8f8]"
                       >
                          Search
                       </button>
                    </div>
                 )}

                 <div className="border border-[#ddd] p-4 bg-[#fcfcfc] min-h-[100px]">
                    {attachedFiles.length === 0 ? (
                       <div className="text-center text-[#999] text-[13px] italic py-4">No Files</div>
                    ) : (
                       <div className="space-y-2">
                          {attachedFiles.map((file, index) => (
                             <div key={index} className="flex items-center justify-between p-2 bg-white border border-[#eee] rounded">
                                <div className="flex items-center gap-2">
                                   <FileText className="w-4 h-4 text-[#007ab2]" />
                                   <div>
                                      <div className="text-[13px] font-bold text-[#333]">{file.name}</div>
                                      <div className="text-[11px] text-[#999]">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                                   </div>
                                </div>
                                <button 
                                   onClick={() => setAttachedFiles(attachedFiles.filter((_, i) => i !== index))}
                                   className="text-red-500 hover:underline text-[11px] font-bold"
                                >
                                   Remove
                                </button>
                             </div>
                          ))}
                       </div>
                    )}
                 </div>
              </div>

              <div className="bg-[#f1f1f1] border-l-4 border-[#007ab2] p-4 text-[13px] italic text-[#555]">
                Required fields are marked with an asterisk: *
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#eee] flex justify-end gap-3 bg-white">
              <button 
                onClick={() => handleCreateDiscussion()}
                disabled={loading}
                className="px-6 py-1.5 bg-[#007ab2] text-white text-[13px] font-bold hover:bg-[#005a8e] transition-colors rounded-sm"
              >
                {loading ? 'Processing...' : 'OK'}
              </button>
              <button 
                onClick={() => setIsAddModalOpen(false)} 
                className="px-6 py-1.5 bg-white border border-[#ddd] text-[13px] font-bold text-[#ca0c86] hover:bg-[#f8f8f8] transition-colors rounded-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select Files Modal */}
      {isSelectFilesModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px] z-[110] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl flex flex-col border border-[#cbd5e1] shadow-2xl rounded-sm max-h-[80vh]">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-[#f8f9fa] border-b border-[#cbd5e1]">
              <h2 className="text-[14px] font-bold text-slate-700">Select Files</h2>
              <button onClick={() => setIsSelectFilesModalOpen(false)} className="text-slate-400 hover:text-red-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <p className="text-[13px] text-[#666]">
                Files can be attached for inclusion in this discussion from the list below.
              </p>

              <div className="space-y-3">
                <h3 className="text-[14px] font-bold text-[#333]">Discussion Files</h3>
                
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="showAllStages"
                    checked={showAllStages}
                    onChange={(e) => setShowAllStages(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="showAllStages" className="text-[13px] text-[#007ab2] italic">
                    Show files from all accessible workflow stages.
                  </label>
                </div>

                {/* Search Input */}
                {searchQuery.trim() && (
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 px-3 py-2 border border-[#ddd] text-[13px] focus:outline-none focus:border-[#007ab2]"
                    />
                    <button 
                      onClick={() => setSearchQuery("")}
                      className="px-4 py-2 bg-white border border-[#ddd] text-[12px] font-bold text-[#007ab2] hover:bg-[#f8f8f8]"
                    >
                      Clear
                    </button>
                  </div>
                )}

                {/* Files List */}
                <div className="border border-[#ddd] bg-white">
                  {submissionFiles.length === 0 ? (
                    <div className="p-6 text-center text-[#999] text-[13px] italic">
                      No files available
                    </div>
                  ) : (
                    <div>
                      {/* Submission Section */}
                      <div className="border-b border-[#ddd]">
                        <div className="bg-[#f8f9fa] px-4 py-2 text-[12px] font-bold text-[#333] uppercase">
                          Submission
                        </div>
                        <div>
                          {submissionFiles
                            .filter(file => !searchQuery.trim() || file.originalName?.toLowerCase().includes(searchQuery.toLowerCase()))
                            .map((file) => (
                              <div key={file.id} className="flex items-center gap-3 p-3 border-b border-[#f0f0f0] last:border-0 hover:bg-[#f8f9fa]">
                                <input 
                                  type="checkbox"
                                  checked={selectedFileIds.has(file.id)}
                                  onChange={(e) => {
                                    const newSelected = new Set(selectedFileIds);
                                    if (e.target.checked) {
                                      newSelected.add(file.id);
                                    } else {
                                      newSelected.delete(file.id);
                                    }
                                    setSelectedFileIds(newSelected);
                                  }}
                                  className="w-4 h-4"
                                />
                                <FileText className="w-4 h-4 text-[#007ab2]" />
                                <div className="flex-1">
                                  <div className="text-[13px] font-bold text-[#007ab2]">{file.originalName || 'Unnamed File'}</div>
                                  <div className="text-[11px] text-[#666]">{file.type || 'Article Text'}</div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#eee] flex justify-end gap-3 bg-white">
              <button 
                onClick={() => {
                  // Add selected files to attached files list
                  setIsSelectFilesModalOpen(false);
                  setSelectedFileIds(new Set());
                }}
                className="px-6 py-1.5 bg-[#007ab2] text-white text-[13px] font-bold hover:bg-[#005a8e] transition-colors rounded-sm"
              >
                OK
              </button>
              <button 
                onClick={() => {
                  setIsSelectFilesModalOpen(false);
                  setSelectedFileIds(new Set());
                }}
                className="px-6 py-1.5 bg-white border border-[#ddd] text-[13px] font-bold text-[#ca0c86] hover:bg-[#f8f8f8] transition-colors rounded-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
