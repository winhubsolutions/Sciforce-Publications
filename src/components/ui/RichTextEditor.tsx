"use client";



import { useState } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export default function RichTextEditor({ value, onChange, placeholder, minHeight = "200px" }: RichTextEditorProps) {
  const [showSource, setShowSource] = useState(false);

  return (
    <div className="border border-slate-200 overflow-hidden rounded-sm bg-white shadow-inner">
      <div className="bg-slate-50 border-b border-slate-200 p-2 flex gap-1 flex-wrap sticky top-0 z-10 items-center">
        {!showSource && (
          <>
            <button type="button" onClick={() => document.execCommand('bold')} className="p-1.5 px-3 hover:bg-white border border-transparent hover:border-slate-200 rounded text-[10px] font-black uppercase transition-all shadow-sm">B</button>
            <button type="button" onClick={() => document.execCommand('italic')} className="p-1.5 px-3 hover:bg-white border border-transparent hover:border-slate-200 rounded text-[10px] font-black italic transition-all shadow-sm">I</button>
            <button type="button" onClick={() => document.execCommand('underline')} className="p-1.5 px-3 hover:bg-white border border-transparent hover:border-slate-200 rounded text-[10px] font-black underline transition-all shadow-sm">U</button>
            <div className="w-[1px] bg-slate-200 mx-1 self-stretch"></div>
            <button type="button" onClick={() => {
              const url = prompt("Enter URL:");
              if (url) document.execCommand('createLink', false, url);
            }} className="p-1.5 px-3 hover:bg-white border border-transparent hover:border-slate-200 rounded text-[10px] font-black uppercase transition-all shadow-sm">Link</button>
            <button type="button" onClick={() => document.execCommand('insertUnorderedList')} className="p-1.5 px-3 hover:bg-white border border-transparent hover:border-slate-200 rounded text-[10px] font-black uppercase transition-all shadow-sm">List</button>
            <button type="button" onClick={() => document.execCommand('insertOrderedList')} className="p-1.5 px-3 hover:bg-white border border-transparent hover:border-slate-200 rounded text-[10px] font-black uppercase transition-all shadow-sm">Ordered</button>
            <div className="w-[1px] bg-slate-200 mx-1 self-stretch"></div>
            <button type="button" onClick={() => document.execCommand('justifyLeft')} className="p-1.5 px-2 hover:bg-white border border-transparent hover:border-slate-200 rounded shadow-sm leading-none">←</button>
            <button type="button" onClick={() => document.execCommand('justifyCenter')} className="p-1.5 px-2 hover:bg-white border border-transparent hover:border-slate-200 rounded shadow-sm leading-none">↔</button>
            <div className="flex-1"></div>
          </>
        )}
        {showSource && <div className="flex-1 text-[10px] font-black uppercase text-slate-400 pl-2">HTML Source Mode</div>}
        
        <button 
          type="button" 
          onClick={() => setShowSource(!showSource)} 
          className={`p-1.5 px-3 border rounded text-[10px] font-black uppercase transition-all shadow-sm flex items-center gap-2 ${showSource ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-[#007ab2] border-slate-200 hover:border-[#007ab2]'}`}
        >
          {showSource ? 'Visual Editor' : 'Source Code'}
        </button>
      </div>

      {showSource ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-6 font-mono text-xs bg-slate-50 text-slate-800 focus:outline-none resize-none block"
          style={{ minHeight }}
          spellCheck={false}
        />
      ) : (
        <div 
          contentEditable 
          onBlur={(e) => onChange(e.currentTarget.innerHTML)}
          dangerouslySetInnerHTML={{ __html: value }}
          className="overflow-y-auto font-sans text-sm focus:outline-none p-6 bg-white prose prose-sm max-w-none prose-slate"
          style={{ minHeight }}
          data-placeholder={placeholder}
        />
      )}
    </div>
  );
}
