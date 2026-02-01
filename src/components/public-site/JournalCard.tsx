"use client";

import Link from "next/link";
import Image from "next/image";
import { Journal } from "@prisma/client";

interface JournalCardProps {
  journal: Journal;
  primaryColor?: string;
  rootDomain?: string;
}

export default function JournalCard({ journal, primaryColor = "#007ab2", rootDomain = "localhost:3000" }: JournalCardProps) {
  const journalUrl = `http://${journal.subdomain}.${rootDomain}`;

  return (
    <article className="bg-white border border-slate-200 rounded-sm p-6 hover:shadow-md transition-shadow group">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Cover / Logo */}
        <div 
          className="w-24 h-32 bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-slate-400 font-serif font-bold text-2xl transition-colors journal-card-logo overflow-hidden relative"
        >
          {journal.logoUrl ? (
            <Image 
              src={journal.logoUrl} 
              alt={journal.name} 
              fill
              className="object-contain p-2"
            />
          ) : (
            journal.name.substring(0, 2).toUpperCase()
          )}
        </div>
        
        {/* Dynamic Hover Styles */}
        <style jsx>{`
          .group:hover .journal-card-logo {
            background-color: ${primaryColor};
            color: white;
          }
        `}</style>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h3 className="text-xl font-serif font-bold group-hover:underline" style={{ color: primaryColor }}>
              <Link href={journalUrl}>
                {journal.name}
              </Link>
            </h3>
            {journal.issn && (
              <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-wide shrink-0">
                ISSN {journal.issn}
              </span>
            )}
          </div>
          
          <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-2">
            {journal.description || "A peer-reviewed journal committed to publishing high-quality research in its field."}
          </p>
          
          <div className="flex items-center justify-between mt-auto">
            <div className="text-xs text-slate-400 font-medium">
              Published by {journal.publisher || "SciForce Publishing"}
            </div>
            <Link 
              href={journalUrl}
              className="text-sm font-bold flex items-center gap-1 hover:opacity-80 transition-opacity"
              style={{ color: primaryColor }}
            >
              View Journal &rarr;
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
