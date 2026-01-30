"use client";

import { useState } from "react";
import { generateArticleReport, generateReviewReport, generateUsageReport } from "@/app/actions/report-actions";
import { Download, FileText, Users, BarChart3 } from "lucide-react";

export default function ReportExportManager({ journalId }: { journalId: string }) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleExport = async (type: 'articles' | 'reviews' | 'usage') => {
    setLoading(type);
    try {
      let csv: string;
      let filename: string;

      switch (type) {
        case 'articles':
          csv = await generateArticleReport(journalId);
          filename = `article_report_${new Date().toISOString().split('T')[0]}.csv`;
          break;
        case 'reviews':
          csv = await generateReviewReport(journalId);
          filename = `review_report_${new Date().toISOString().split('T')[0]}.csv`;
          break;
        case 'usage':
          csv = await generateUsageReport(journalId);
          filename = `usage_report_${new Date().toISOString().split('T')[0]}.csv`;
          break;
      }

      // Trigger download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      alert("Export failed: " + (e as Error).message);
    } finally {
      setLoading(null);
    }
  };

  const reports = [
    {
      id: 'articles',
      title: 'Article Report',
      description: 'Export all submissions with metadata, status, and publication details',
      icon: FileText,
      color: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    {
      id: 'reviews',
      title: 'Review Report',
      description: 'Export reviewer assignments, recommendations, and completion status',
      icon: Users,
      color: 'text-purple-600 bg-purple-50 border-purple-200'
    },
    {
      id: 'usage',
      title: 'Usage Statistics',
      description: 'Export article views and downloads with geographic data',
      icon: BarChart3,
      color: 'text-green-600 bg-green-50 border-green-200'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 p-6 border border-slate-200 rounded-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-1">Report Exports</h2>
        <p className="text-xs text-slate-500">Generate CSV reports for editorial analytics and compliance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reports.map(report => (
          <div key={report.id} className="ojs-box bg-white p-6 border border-slate-200">
            <div className={`w-12 h-12 rounded-lg ${report.color} flex items-center justify-center mb-4`}>
              <report.icon className="w-6 h-6" />
            </div>
            
            <h3 className="text-sm font-bold text-slate-800 mb-2">{report.title}</h3>
            <p className="text-xs text-slate-500 mb-4 min-h-[40px]">{report.description}</p>
            
            <button
              onClick={() => handleExport(report.id as any)}
              disabled={loading === report.id}
              className="ojs-btn ojs-btn-primary w-full flex items-center justify-center gap-2 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              {loading === report.id ? 'Generating...' : 'Export CSV'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
