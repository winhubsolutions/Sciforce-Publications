"use client";

import { useState, useEffect } from "react";
import { getRecommendedByAuthor, getRecommendedBySimilarity } from "@/app/actions/recommendation-actions";
import { FileText, User, Sparkles } from "lucide-react";
import Link from "next/link";

interface RelatedArticlesProps {
  submissionId: string;
  subdomain: string;
}

export default function RelatedArticles({ submissionId, subdomain }: RelatedArticlesProps) {
  const [byAuthor, setByAuthor] = useState<any[]>([]);
  const [bySimilarity, setBySimilarity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [author, similar] = await Promise.all([
          getRecommendedByAuthor(submissionId, 3),
          getRecommendedBySimilarity(submissionId, 3)
        ]);
        setByAuthor(author);
        setBySimilarity(similar);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [submissionId]);

  if (loading) return null;
  if (byAuthor.length === 0 && bySimilarity.length === 0) return null;

  return (
    <div className="space-y-6">
      {byAuthor.length > 0 && (
        <div className="ojs-box bg-white p-6 border border-slate-200">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-[#007ab2]" /> More by this Author
          </h3>
          <div className="space-y-3">
            {byAuthor.map(article => (
              <Link
                key={article.id}
                href={`/${subdomain}/article/${article.id}`}
                className="block group"
              >
                <h4 className="text-sm font-bold text-slate-800 group-hover:text-[#007ab2] transition-colors">
                  {article.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {article.issue?.volume && `Vol ${article.issue.volume.number}, `}
                  {article.issue?.number && `No ${article.issue.number}`}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {bySimilarity.length > 0 && (
        <div className="ojs-box bg-white p-6 border border-slate-200">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#007ab2]" /> Related Articles
          </h3>
          <div className="space-y-3">
            {bySimilarity.map(article => (
              <Link
                key={article.id}
                href={`/${subdomain}/article/${article.id}`}
                className="block group"
              >
                <h4 className="text-sm font-bold text-slate-800 group-hover:text-[#007ab2] transition-colors">
                  {article.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {article.author.fullName} • {article.issue?.volume && `Vol ${article.issue.volume.number}, `}
                  {article.issue?.number && `No ${article.issue.number}`}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
