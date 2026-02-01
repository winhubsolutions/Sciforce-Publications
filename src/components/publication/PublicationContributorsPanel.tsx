"use client";

import { useState } from "react";

interface Author {
  name: string;
  email: string;
  role: string;
  primary?: boolean;
  affiliation?: string;
  country?: string;
}

export default function PublicationContributorsPanel({ submission, onUpdate }: { submission: any, onUpdate: () => void }) {
  // Parse authorsJson or use default author relation
  let authors: Author[] = [];
  if (submission.authorsJson && Array.isArray(submission.authorsJson)) {
      authors = submission.authorsJson;
  } else if (submission.author) {
      authors = [{
          name: submission.author.fullName,
          email: submission.author.email,
          role: "Author",
          primary: true
      }];
  }

  return (
    <div className="space-y-6">
         <div className="ojs-box">
             <div className="ojs-box-header">
                 <span>Contributors</span>
                 <div className="flex gap-4">
                     <button className="ojs-btn-link">Order</button>
                     <button className="ojs-btn-link">+ Add Contributor</button>
                 </div>
             </div>

             <div className="overflow-x-auto">
                 <table className="ojs-table">
                    <thead>
                        <tr>
                            <th className="w-[40%]">Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee]">
                        {authors.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="p-12 text-center text-[#999] text-[13px] italic">No contributors listed.</td>
                            </tr>
                        ) : (
                            authors.map((author, idx) => (
                                <tr key={idx} className="hover:bg-[#f8f8f8]">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                           <span className="text-[13px] font-bold text-[#333]">{author.name}</span>
                                           {author.primary && (
                                                <span className="pkpBadge pkpBadge--primary text-[8px] font-black">Primary Contact</span>
                                           )}
                                        </div>
                                        <div className="text-[11px] text-[#777] leading-tight mt-1">{author.affiliation || "No affiliation recorded"}</div>
                                    </td>
                                    <td className="px-4 py-3 text-[13px] text-[#555]">{author.email}</td>
                                    <td className="px-4 py-3 text-[13px] text-[#555] uppercase font-black tracking-tighter">{author.role}</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex gap-3 justify-end items-center">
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
                Contributors listed here will be included in the submission metadata. The primary contact is responsible for correspondence during the publication process.
             </p>
         </div>
    </div>
  );
}
