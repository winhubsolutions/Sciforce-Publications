"use client";

import { useState } from "react";
import { toCSL, generateAPA, generateMLA, generateChicago, generateBibTeX } from "@/lib/citation-utils";
import { Download, Copy, Check } from "lucide-react";

interface CitationExportProps {
  article: {
    id: string;
    title: string;
    author: { fullName: string };
    journal: { name: string; issn?: string | null; publisher?: string | null };
    issue?: { number: string; volume?: { number: number } } | null;
    doi?: string | null;
    datePublished?: Date | null;
  };
}

export default function CitationExport({ article }: CitationExportProps) {
  const [activeFormat, setActiveFormat] = useState<'apa' | 'mla' | 'chicago' | 'bibtex'>('apa');
  const [copied, setCopied] = useState(false);

  const csl = toCSL(article);
  
  const citations = {
    apa: generateAPA(csl),
    mla: generateMLA(csl),
    chicago: generateChicago(csl),
    bibtex: generateBibTeX(csl, `article_${article.id}`)
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(citations[activeFormat]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([citations[activeFormat]], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `citation_${activeFormat}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="ojs-box bg-white p-6 border border-slate-200">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">
        How to Cite
      </h3>

      <div className="flex gap-2 mb-4 border-b border-slate-200">
        {(['apa', 'mla', 'chicago', 'bibtex'] as const).map(format => (
          <button
            key={format}
            onClick={() => setActiveFormat(format)}
            className={`px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
              activeFormat === format
                ? 'border-b-2 border-[#007ab2] text-[#007ab2]'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {format === 'bibtex' ? 'BibTeX' : format.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="bg-slate-50 p-4 rounded border border-slate-200 mb-4">
        <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap break-words">
          {citations[activeFormat]}
        </pre>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="ojs-btn ojs-btn-secondary flex items-center gap-2 text-xs"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <button
          onClick={handleDownload}
          className="ojs-btn ojs-btn-secondary flex items-center gap-2 text-xs"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
      </div>
    </div>
  );
}
