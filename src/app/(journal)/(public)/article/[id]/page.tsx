import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, Calendar, User, FileText, Download } from "lucide-react";
import { format } from "date-fns";
import { Metadata } from "next";
import { generateArticleScholarMetadata, generateScholarMetaTags } from "@/lib/google-scholar";
import { generateArticleDublinCore } from "@/lib/dublin-core";
import { getArticleSEO } from "@/lib/seo-utils";
import { getCurrentJournal } from "@/lib/journal";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const journal = await getCurrentJournal();
  
  if (!journal) {
    return { title: 'Article Not Found' };
  }
  
  const article = await prisma.submission.findUnique({
    where: { id },
    include: {
      author: true,
      issue: {
        include: { 
          volume: true,
          journal: true
        }
      },
      journal: true
    }
  });

  if (!article || article.journalId !== journal.id) {
    return {
      title: 'Article Not Found'
    };
  }

  const seo = getArticleSEO(article);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  
  // Generate Google Scholar metadata
  const scholarMeta = generateArticleScholarMetadata(article, baseUrl);
  const scholarTags = generateScholarMetaTags(scholarMeta);
  
  // Generate Dublin Core metadata
  const dcTags = generateArticleDublinCore(article);

  // Combine all meta tags
  const otherMetaTags = [
    ...scholarTags.map(tag => ({ name: tag.name, content: tag.content })),
    ...Object.entries(dcTags).map(([name, content]) => ({ name, content }))
  ];

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    authors: seo.author ? [{ name: seo.author }] : undefined,
    alternates: {
      canonical: `${baseUrl}${seo.canonical}`
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'article',
      publishedTime: article.datePublished?.toISOString(),
      authors: [article.author.fullName]
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description
    },
    other: otherMetaTags.reduce((acc, tag) => {
      acc[tag.name] = tag.content;
      return acc;
    }, {} as Record<string, string>)
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const journal = await getCurrentJournal();

  if (!journal) {
    notFound();
  }

  const article = await prisma.submission.findUnique({
    where: { id },
    include: {
        author: true,
        issue: {
            include: { volume: true }
        },
        journal: true,
        files: true
    }
  });

  if (!article || article.journalId !== journal.id) {
    notFound();
  }

  const pdfFile = article.files.find(f => f.path.endsWith(".pdf"));

  return (
    <main className="min-h-screen bg-white">
      {/* Header / Navigation */}
      <header className="border-b border-slate-100 sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link 
                href="/"
                className="text-sm font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-2"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Issue
            </Link>
            <div className="font-bold text-slate-900">{article.journal.name}</div>
        </div>
      </header>

      <article className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8 space-y-4">
            {article.issue && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-600 uppercase tracking-widest">
                    <Calendar className="w-3 h-3" />
                    Vol {article.issue.volume?.number}, No {article.issue.number} ({article.issue.year})
                </div>
            )}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
                {article.title}
            </h1>
            <div className="flex items-center gap-4 text-slate-600">
                <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span className="font-medium">{article.author.fullName}</span>
                </div>
                {article.datePublished && (
                    <div className="text-sm">
                        Published {format(new Date(article.datePublished), "MMM d, yyyy")}
                    </div>
                )}
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-12">
            <div className="lg:col-span-2 space-y-8">
                <section>
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Abstract</h3>
                    <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed">
                        {article.abstract}
                    </div>
                </section>

                <section className="pt-8 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-4">How to Cite</h3>
                    <div className="bg-slate-50 p-6 rounded-xl text-sm text-slate-600 font-mono">
                        {article.author.fullName}. ({article.issue?.year}). {article.title}. {article.journal.name}, {article.issue?.volume?.number}({article.issue?.number}).
                    </div>
                </section>
            </div>

            <div className="space-y-6">
                <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
                    <h3 className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                        <FileText className="w-5 h-5" /> Full Article
                    </h3>
                    
                    {pdfFile ? (
                        <a 
                            href={`/api/files/${pdfFile.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                        >
                            <Download className="w-4 h-4" /> Download PDF
                        </a>
                    ) : (
                        <div className="text-center py-4 text-indigo-400 text-sm font-medium bg-white/50 rounded-lg">
                            PDF Not Available
                        </div>
                    )}
                </div>
            </div>
        </div>
      </article>
    </main>
  );
}
