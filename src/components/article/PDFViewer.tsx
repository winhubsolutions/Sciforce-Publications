"use client";

import { useState } from "react";
import { X, ZoomIn, ZoomOut, Download, ChevronLeft, ChevronRight } from "lucide-react";

interface PDFViewerProps {
  pdfUrl: string;
  filename: string;
  onClose?: () => void;
}

export default function PDFViewer({ pdfUrl, filename, onClose }: PDFViewerProps) {
  const [scale, setScale] = useState(1.0);

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.5));

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-[#1a2b3c] border-b border-slate-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-sm font-bold text-white">{filename}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            className="p-2 hover:bg-white/10 rounded transition-colors text-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <span className="text-xs font-mono text-slate-300 min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          
          <button
            onClick={handleZoomIn}
            className="p-2 hover:bg-white/10 rounded transition-colors text-white"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-6 bg-slate-700 mx-2" />

          <button
            onClick={handleDownload}
            className="p-2 hover:bg-white/10 rounded transition-colors text-white"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>

          {onClose && (
            <>
              <div className="w-px h-6 bg-slate-700 mx-2" />
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded transition-colors text-white"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* PDF Content */}
      <div className="flex-1 overflow-auto bg-slate-900 flex items-center justify-center p-8">
        <div 
          className="bg-white shadow-2xl"
          style={{ 
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            transition: 'transform 0.2s ease'
          }}
        >
          <iframe
            src={pdfUrl}
            className="w-[800px] h-[1100px] border-0"
            title={filename}
          />
        </div>
      </div>
    </div>
  );
}
