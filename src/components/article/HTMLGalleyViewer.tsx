"use client";

import { useState } from "react";
import { FileText, Eye, Download } from "lucide-react";

interface HTMLGalleyViewerProps {
  htmlContent: string;
  title: string;
  onClose?: () => void;
}

export default function HTMLGalleyViewer({ htmlContent, title, onClose }: HTMLGalleyViewerProps) {
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Header */}
      <div className="bg-[#1a2b3c] border-b border-slate-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <FileText className="w-5 h-5 text-[#007ab2]" />
          <h3 className="text-sm font-bold text-white">{title}</h3>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-white hover:bg-white/10 rounded transition-colors"
          >
            Close
          </button>
        )}
      </div>

      {/* HTML Content */}
      <div className="flex-1 overflow-auto bg-white">
        <div className="max-w-4xl mx-auto px-8 py-12">
          <article 
            className="prose prose-slate max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </div>
    </div>
  );
}
