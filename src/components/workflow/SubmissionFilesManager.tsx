"use client";

import { useState, useEffect } from "react";
import { Search, ChevronRight, FileText, Info, Settings } from "lucide-react";
import FileUploadWizard from "./FileUploadWizard";
import { format } from "date-fns";
import { deleteSubmissionFile } from "@/app/actions/upload-actions";
import EditFileModal from "./EditFileModal";
import FileInformationCenterModal from "./FileInformationCenterModal";

interface SubmissionFile {
  id: string;
  type: string;
  originalName: string | null;
  path: string;
  mimeType: string | null;
  revision: number;
  fileStage: string;
  createdAt?: string | Date | null;
}

interface SubmissionFilesManagerProps {
  submissionId: string;
  files: SubmissionFile[];
  stage?: string;
  title?: string;
  onRefresh?: () => void;
}

export default function SubmissionFilesManager({ 
  submissionId, 
  files: initialFiles, 
  title = "Submission Files",
  onRefresh 
}: SubmissionFilesManagerProps) {
  const [files, setFiles] = useState<SubmissionFile[]>(initialFiles);
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [isUploadWizardOpen, setIsUploadWizardOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<SubmissionFile | null>(null);
  const [infoFile, setInfoFile] = useState<SubmissionFile | null>(null);

  useEffect(() => {
    setFiles(initialFiles);
  }, [initialFiles]);

  const toggleFile = (id: string) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedFiles(newExpanded);
  };

  return (
    <div className="ojs-box mb-10 overflow-hidden">
      {/* Table Header Bar */}
      <div className="flex justify-between items-center px-4 py-2 border-b border-[#ddd]">
        <span className="text-[14px] font-bold text-[#333]">{title}</span>
        <div className="flex gap-4">
          <button className="ojs-btn-link">
            <Search className="w-3.5 h-3.5" /> Search
          </button>
          <button
            onClick={() => setIsUploadWizardOpen(true)}
            className="ojs-btn-link"
          >
            Upload/Select Files
          </button>
        </div>
      </div>

      {files.length === 0 ? (
        <div className="empty-state border-none bg-transparent">
          <FileText className="empty-state-icon" />
          <p className="empty-state-text">No files have been uploaded.</p>
          <button
            onClick={() => setIsUploadWizardOpen(true)}
            className="ojs-btn-link mt-2"
          >
            + Upload/Select Files
          </button>
        </div>
      ) : (
        <table className="ojs-table">
          <tbody className="divide-y divide-slate-100">
            {files.map((file) => {
              const isExpanded = expandedFiles.has(file.id);
              const mockShortId = file.id.split('-')[0].slice(0, 4);
              return (
                <React.Fragment key={file.id}>
                  <tr className="hover:bg-slate-50 transition-colors group">
                    <td className="px-4 py-3.5 align-middle w-full">
                      <div className="flex items-center gap-3">
                         <button onClick={() => toggleFile(file.id)} className="flex items-center justify-center p-1 hover:bg-slate-100 rounded">
                            <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-90 text-[var(--ojs-primary)]' : ''}`} />
                         </button>
                         <div className="flex items-center gap-3">
                            <div className="shrink-0 w-8 h-10 border border-slate-200 bg-slate-50 rounded-sm flex flex-col items-center justify-center text-[8px] text-slate-400 font-bold overflow-hidden">
                               <div className="bg-slate-200 w-full h-1.5 mb-auto" />
                               DOC
                            </div>
                            <div className="ojs-file-id font-mono text-[9px]">{mockShortId}</div>
                            <a
                              href={file.path}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-900 text-[13px] font-semibold hover:text-[var(--ojs-primary)] transition-colors"
                            >
                              {file.originalName}
                            </a>
                         </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-400 text-[11px] font-medium whitespace-nowrap align-middle">
                      {file.createdAt ? format(new Date(file.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right align-middle">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-tight bg-slate-100 px-1.5 py-0.5 rounded">
                        {file.type ? file.type.split('_')[0] : 'FILE'}
                      </span>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={3} className="px-14 py-3 border-b border-slate-100">
                        <div className="flex gap-4 items-center">
                           <button 
                                onClick={() => setInfoFile(file)}
                                className="ojs-btn-link text-slate-600"
                           >
                                <Info className="w-3.5 h-3.5" /> Info
                           </button>
                           <button 
                                onClick={() => setEditingFile(file)}
                                className="ojs-btn-link text-slate-600"
                           >
                                <Settings className="w-3.5 h-3.5" /> Edit
                           </button>
                           <div className="w-px h-3 bg-slate-200" />
                           <button 
                              onClick={async () => {
                                if (confirm("Are you sure you want to delete this file?")) {
                                  try {
                                    await deleteSubmissionFile(file.id, submissionId);
                                    onRefresh?.();
                                  } catch {
                                    alert("Failed to delete file.");
                                  }
                                }
                              }}
                              className="text-pink-600 font-bold uppercase text-[10px] hover:underline"
                           >
                              Delete
                           </button>
                           <div className="w-px h-3 bg-slate-200" />
                           <a href={file.path} download className="ojs-btn-link">Download</a>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      )}

      {files.length > 0 && (
         <div className="p-3 border-t border-slate-100 bg-slate-50/30 flex justify-end">
            <button 
              onClick={() => {
                files.forEach((file, index) => {
                  setTimeout(() => {
                    const link = document.createElement("a");
                    link.href = file.path;
                    link.download = file.originalName || "file";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }, index * 200); // Small delay to avoid browser blocking
                });
              }}
              className="ojs-btn ojs-btn-secondary py-1.5 px-3 border-none bg-transparent shadow-none hover:bg-slate-100 italic"
            >
              Download All Files
            </button>
         </div>
      )}

      {isUploadWizardOpen && (
        <FileUploadWizard
          submissionId={submissionId}
          onClose={() => setIsUploadWizardOpen(false)}
          onComplete={() => {
            setIsUploadWizardOpen(false);
            onRefresh?.();
          }}
        />
      )}

      {editingFile && (
        <EditFileModal 
             submissionId={submissionId}
             file={editingFile}
             onClose={() => setEditingFile(null)}
             onComplete={() => {
                setEditingFile(null);
                onRefresh?.();
             }}
        />
      )}

      {infoFile && (
        <FileInformationCenterModal
            submissionId={submissionId}
            file={infoFile}
            onClose={() => setInfoFile(null)}
        />
      )}
    </div>
  );
}

import React from "react";
