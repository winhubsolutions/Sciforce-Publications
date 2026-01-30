"use client";

import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  url: string;
}

export default function PDFViewer({ url }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.2);
  const [loading, setLoading] = useState(true);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setLoading(false);
  }

  return (
    <div className="flex flex-col items-center bg-[#525659] min-h-[800px] p-8">
      {/* Toolbar */}
      <div className="sticky top-4 z-10 flex items-center gap-4 bg-[#333] text-white px-6 py-2 rounded shadow-lg mb-8">
        <div className="flex items-center gap-2 border-r border-gray-600 pr-4">
          <button
            onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
            disabled={pageNumber <= 1}
            className="p-1 hover:bg-gray-700 rounded disabled:opacity-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium">
            Page {pageNumber} of {numPages}
          </span>
          <button
            onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
            disabled={pageNumber >= numPages}
            className="p-1 hover:bg-gray-700 rounded disabled:opacity-50"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-r border-gray-600 pr-4">
          <button
            onClick={() => setScale(prev => Math.max(prev - 0.2, 0.6))}
            className="p-1 hover:bg-gray-700 rounded"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium min-w-[3rem] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale(prev => Math.min(prev + 0.2, 2.5))}
            className="p-1 hover:bg-gray-700 rounded"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
        </div>

        <a
          href={url}
          download
          className="flex items-center gap-2 hover:bg-gray-700 px-3 py-1 rounded text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Download
        </a>
      </div>

      {/* Viewer */}
      <div className="shadow-2xl">
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="text-white flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Loading PDF...
            </div>
          }
          error={
             <div className="text-white bg-red-500/20 p-4 rounded border border-red-500">
                Failed to load PDF file.
             </div>
          }
        >
          <Page 
            pageNumber={pageNumber} 
            scale={scale}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            className="bg-white"
          />
        </Document>
      </div>
    </div>
  );
}
