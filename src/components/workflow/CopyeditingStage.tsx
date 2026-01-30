"use client";

import { FileText, Upload, CheckCircle2, MessageSquare, Download } from "lucide-react";
import { format } from "date-fns";

interface FileData {
  id: string;
  originalName?: string | null;
  path: string;
  type: string;
  fileStage?: string;
  revision: number;
}

interface CopyeditingStageProps {
  submissionId: string;
  files: FileData[];
}

export default function CopyeditingStage({ submissionId, files }: CopyeditingStageProps) {
  // OJS Parity: CopyeditingStage mostly tracks "COPYEDITED" file stage.
  const copyeditedFiles = files.filter(f => f.fileStage === "COPYEDITED");

  return (
    <div className="space-y-6">
      {/* Utility Toolbar */}
      <div className="bg-[#f8fafc] border border-slate-200 p-4 flex items-center justify-between">
        <div>
           <h3 className="text-[10px] font-black uppercase tracking-widest text-[#1a2b3c]">Copyediting Workflow</h3>
           <p className="text-[11px] text-slate-500 font-bold">Files are reviewed for grammar and style before production.</p>
        </div>
        <div className="flex gap-4 items-center">
            <div className="text-right">
                <div className="text-xl font-black text-slate-800 leading-none">{copyeditedFiles.length}</div>
                <div className="text-[9px] font-black text-slate-400 uppercase mt-1">Files</div>
            </div>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="text-right">
                <div className="text-xl font-black text-slate-800 leading-none">0</div>
                <div className="text-[9px] font-black text-slate-400 uppercase mt-1">Queries</div>
            </div>
        </div>
      </div>

      {/* Industrial Files Grid */}
      <div className="ojs-box">
        <div className="ojs-box-header flex justify-between items-center bg-slate-50">
            <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#007ab2]" />
                <span>COPYEDITED FILES</span>
            </div>
            <button className="text-[10px] font-black text-[#007ab2] uppercase hover:underline flex items-center gap-1">
                <Upload className="w-3 h-3" /> Upload Version
            </button>
        </div>

        {copyeditedFiles.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs italic">
                No copyedited versions have been uploaded to this stage.
                <p className="mt-2 text-slate-300 font-bold">Assigned copyeditors will upload files here.</p>
            </div>
        ) : (
            <table className="ojs-table">
               <thead>
                  <tr>
                     <th>File Name</th>
                     <th>Revision</th>
                     <th>Date</th>
                     <th className="text-right">Actions</th>
                  </tr>
               </thead>
               <tbody>
                  {copyeditedFiles.map(file => (
                      <tr key={file.id}>
                          <td className="font-bold text-slate-800 text-xs text-indigo-700 underline cursor-pointer">
                              {file.originalName || file.path.split('/').pop()}
                          </td>
                          <td className="text-[10px] font-bold text-slate-500">v{file.revision}</td>
                          <td className="text-[10px] font-bold text-slate-500">{format(new Date(), 'yyyy-MM-dd')}</td>
                          <td className="text-right">
                              <button className="text-slate-400 hover:text-[#007ab2]"><Download className="w-3.5 h-3.5" /></button>
                          </td>
                      </tr>
                  ))}
               </tbody>
            </table>
        )}
      </div>

      {/* Discussion Area - Industrial Style */}
      <div className="ojs-box">
        <div className="ojs-box-header flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>DISCUSSIONS</span>
        </div>
        <div className="p-10 text-center bg-slate-50/50">
            <p className="text-[11px] text-slate-500 font-bold">No active editorial discussions.</p>
            <button className="mt-4 text-[10px] font-black text-[#007ab2] uppercase hover:underline">
                Add Discussion
            </button>
        </div>
      </div>

      {/* Completion Control */}
      <div className="flex justify-end pt-2">
          <button className="ojs-btn ojs-btn-primary flex items-center gap-2">
             <CheckCircle2 className="w-3.5 h-3.5" /> Finalize Stage
          </button>
      </div>
    </div>
  );
}
