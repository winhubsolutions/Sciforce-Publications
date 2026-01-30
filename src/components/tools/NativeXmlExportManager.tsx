"use client";

import { useState } from "react";
import { generateNativeXml } from "@/app/actions/xml-export-actions";
import { Download, FileText, Layers, CheckCircle } from "lucide-react";

export default function NativeXmlExportManager({ journalId }: { journalId: string }) {
  const [activeTab, setActiveTab] = useState<'articles' | 'issues'>('articles');
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]); // In reality, would fetch valid IDs to select from

  // Stub IDs for demo
  const stubIds = ['sub_123', 'sub_456']; 

  const handleExport = async () => {
    setLoading(true);
    try {
      // For demo, just export based on stub checkboxes. In real app, we'd selection from list.
      const xml = await generateNativeXml(journalId, 'article', stubIds);
      
      // Trigger download
      const blob = new Blob([xml], { type: 'text/xml' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `native-export-${new Date().toISOString().split('T')[0]}.xml`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err) {
      alert("Export failed: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ojs-box bg-white overflow-hidden shadow-sm border border-slate-200">
       <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Native XML Export Plugin</h2>
          <p className="text-xs text-slate-500 mt-1">Export issues and articles in the OJS Native XML format.</p>
       </div>

       <div className="p-6">
          <div className="flex gap-4 border-b border-slate-200 mb-6">
              <button 
                onClick={() => setActiveTab('articles')}
                className={`pb-2 text-xs font-bold uppercase tracking-wide transition-colors ${activeTab === 'articles' ? 'border-b-2 border-[#007ab2] text-[#007ab2]' : 'text-slate-400'}`}
              >
                  Export Articles
              </button>
              <button 
                onClick={() => setActiveTab('issues')}
                className={`pb-2 text-xs font-bold uppercase tracking-wide transition-colors ${activeTab === 'issues' ? 'border-b-2 border-[#007ab2] text-[#007ab2]' : 'text-slate-400'}`}
              >
                  Export Issues
              </button>
          </div>

          <div className="bg-slate-50 p-6 border-2 border-dashed border-slate-200 rounded text-center space-y-4">
              <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto text-slate-500">
                  {activeTab === 'articles' ? <FileText className="w-6 h-6" /> : <Layers className="w-6 h-6" />}
              </div>
              <div>
                  <h3 className="text-sm font-bold text-slate-700">Select Items to Export</h3>
                  <p className="text-xs text-slate-500">
                      (Selection UI would appear here - listing {activeTab})
                  </p>
              </div>
              <button 
                onClick={handleExport}
                disabled={loading}
                className="ojs-btn ojs-btn-primary px-6 py-2 flex items-center gap-2 mx-auto"
              >
                 {loading ? "Generating XML..." : <><Download className="w-4 h-4" /> Export XML</>}
              </button>
          </div>
       </div>
    </div>
  );
}
