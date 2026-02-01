"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";

export default function PublicationGalleysPanel({ submission, onUpdate }: { submission: any, onUpdate: () => void }) {
  // Filter for 'GALLEY' stage files
  const galleys = submission.files?.filter((f: any) => f.fileStage === "GALLEY") || [];

  return (
    <div className="space-y-6">
         <div className="ojs-box">
             <div className="ojs-box-header">
                 <span>Galleys</span>
                 <div className="flex gap-4">
                     <button className="ojs-btn-link">Order</button>
                     <button className="ojs-btn-link">+ Add Galley</button>
                 </div>
             </div>

             <div className="overflow-x-auto">
                 <table className="ojs-table">
                    <thead>
                        <tr>
                            <th className="w-[60%]">Label</th>
                            <th>Language</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee]">
                        {galleys.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="p-12 text-center text-[#999] text-[13px] italic">No galleys have been created.</td>
                            </tr>
                        ) : (
                            galleys.map((file: any) => (
                                <tr key={file.id} className="hover:bg-[#f8f8f8]">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                           <ChevronRight className="w-3.5 h-3.5 text-[#999]" />
                                           <span className="text-[13px] font-bold text-[#007ab2] cursor-pointer hover:underline">
                                              {file.originalName.split('.').slice(0, -1).join('.') || "PDF"}
                                           </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-[#555]">English</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex gap-3 justify-end items-center">
                                            <button className="ojs-btn-link">Change File</button>
                                            <button className="ojs-btn-link">Edit</button>
                                            <button className="text-[10px] font-black uppercase text-red-700 hover:underline">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                 </table>
             </div>
         </div>
         
         <div className="pt-4">
             <p className="text-[11px] text-[#999] font-medium leading-relaxed italic">
                Publishing galleys allows readers to download or view the article in specific formats (e.g. PDF, HTML, XML). Each galley must be associated with a production file.
             </p>
         </div>
    </div>
  );
}
