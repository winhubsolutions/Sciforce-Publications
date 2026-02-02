"use client";

import { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Download, 
  Moon, 
  Sun, 
  Maximize, 
  List, 
  Highlighter,
  MessageSquare
} from 'lucide-react';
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
  const [scale, setScale] = useState<number>(1.1);
  const [isNightMode, setIsNightMode] = useState(false);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col h-screen ${isNightMode ? 'bg-[#1a1a1a]' : 'bg-[#525659]'} transition-colors duration-300 overflow-hidden relative`}
    >
      {/* Premium Toolbar */}
      <div className="z-20 flex items-center justify-between bg-[#2d2d2d] text-white px-6 py-3 shadow-xl border-b border-black/20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowThumbnails(!showThumbnails)}
            className={`p-2 rounded-lg transition-colors ${showThumbnails ? 'bg-[#007ab2] text-white' : 'hover:bg-white/10 text-gray-400'}`}
            title="Thumbnails"
          >
            <List className="w-5 h-5" />
          </button>
          
          <div className="h-6 w-px bg-white/10" />

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
              disabled={pageNumber <= 1}
              className="p-1.5 hover:bg-white/10 rounded-lg disabled:opacity-30 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 px-2">
               <input 
                 type="number" 
                 value={pageNumber} 
                 onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (val > 0 && val <= numPages) setPageNumber(val);
                 }}
                 className="w-12 bg-black/30 border border-white/10 rounded px-1 py-0.5 text-center text-sm font-bold focus:outline-none focus:border-[#007ab2]"
               />
               <span className="text-xs font-black text-gray-500 uppercase tracking-widest">of {numPages}</span>
            </div>
            <button
              onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
              disabled={pageNumber >= numPages}
              className="p-1.5 hover:bg-white/10 rounded-lg disabled:opacity-30 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 bg-black/20 px-4 py-1.5 rounded-full border border-white/5">
          <div className="flex items-center gap-1">
            <button onClick={() => setScale(prev => Math.max(prev - 0.1, 0.5))} className="p-1.5 hover:text-[#007ab2] transition-colors"><ZoomOut className="w-4 h-4" /></button>
            <span className="text-xs font-black min-w-[3rem] text-center tracking-tighter">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScale(prev => Math.min(prev + 0.1, 3.0))} className="p-1.5 hover:text-[#007ab2] transition-colors"><ZoomIn className="w-4 h-4" /></button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-black/30 p-1 rounded-lg">
             <button 
               onClick={() => setIsNightMode(false)} 
               className={`p-1.5 rounded-md transition-all ${!isNightMode ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-white'}`}
             >
                <Sun className="w-4 h-4" />
             </button>
             <button 
               onClick={() => setIsNightMode(true)} 
               className={`p-1.5 rounded-md transition-all ${isNightMode ? 'bg-[#007ab2] text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
             >
                <Moon className="w-4 h-4" />
             </button>
          </div>

          <div className="h-6 w-px bg-white/10 mx-1" />

          <button 
            onClick={toggleFullscreen} 
            className={`p-2 rounded-lg transition-colors ${isFullscreen ? 'bg-[#007ab2] text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
          >
            <Maximize className="w-5 h-5" />
          </button>
          
          <a
            href={url}
            download
            className="flex items-center gap-2 bg-[#007ab2] hover:bg-[#00608c] text-white px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/10"
          >
            <Download className="w-4 h-4" />
            Save
          </a>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Thumbnail Sidebar */}
        {showThumbnails && (
           <div className={`w-64 border-r border-black/20 overflow-y-auto p-4 space-y-4 animate-in slide-in-from-left duration-300 ${isNightMode ? 'bg-[#252525]' : 'bg-[#e5e5e5]'}`}>
              {[...Array(numPages)].map((_, i) => (
                <div 
                  key={i} 
                  onClick={() => setPageNumber(i + 1)}
                  className={`cursor-pointer transition-all duration-300 border-4 rounded p-1 ${pageNumber === i + 1 ? 'border-[#007ab2] bg-white' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <Document file={url} loading={null}>
                    <Page pageNumber={i + 1} width={200} renderTextLayer={false} renderAnnotationLayer={false} />
                  </Document>
                  <div className="text-[10px] font-black text-center mt-2 text-gray-500">PAGE {i + 1}</div>
                </div>
              ))}
           </div>
        )}

        {/* Main Viewer Area */}
        <div className="flex-1 overflow-auto bg-transparent flex justify-center p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <div className={`transition-all duration-500 shadow-2xl relative ${isNightMode ? 'invert brightness-90 hue-rotate-180 contrast-125' : ''}`}>
             <div className="absolute top-0 right-0 p-4 space-y-2 z-10 opacit-0 hover:opacity-100 transition-opacity">
                <button className="flex items-center gap-2 bg-white/90 backdrop-blur shadow p-2 rounded-lg text-black hover:bg-[#007ab2] hover:text-white transition-colors">
                   <Highlighter className="w-4 h-4" />
                </button>
                <button className="flex items-center gap-2 bg-white/90 backdrop-blur shadow p-2 rounded-lg text-black hover:bg-[#007ab2] hover:text-white transition-colors">
                   <MessageSquare className="w-4 h-4" />
                </button>
             </div>

             <Document
                file={url}
                onLoadSuccess={onDocumentLoadSuccess}
                loading={
                  <div className="flex flex-col items-center gap-4 py-12">
                     <div className="w-12 h-12 border-4 border-[#007ab2] border-t-transparent rounded-full animate-spin" />
                     <span className="text-white text-xs font-black uppercase tracking-[0.3em]">Processing Layout...</span>
                  </div>
                }
                error={
                  <div className="bg-red-500 text-white p-6 rounded-2xl shadow-2xl border-4 border-white">
                     <div className="font-black text-xl mb-2">ACCESS ERROR</div>
                     <p className="text-sm font-medium opacity-80">The PDF stream could not be decoded. Please check your connection.</p>
                  </div>
                }
             >
                <Page 
                  pageNumber={pageNumber} 
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  className="bg-white rounded shadow-2xl"
                />
             </Document>
          </div>
        </div>
      </div>

      {/* Page Progress Indicator (Floating) */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 z-30 pointer-events-none opacity-50 hover:opacity-100 transition-opacity">
         {[...Array(Math.min(numPages, 20))].map((_, i) => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-500 ${pageNumber === i + 1 ? 'w-6 bg-[#007ab2]' : 'w-2 bg-white/20'}`} 
            />
         ))}
      </div>
    </div>
  );
}
