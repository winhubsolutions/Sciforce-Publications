"use client";

import { useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Check, ChevronRight, Upload, FileText, Info } from "lucide-react";
import { submitArticle } from "@/lib/actions/submission";

const steps = [
  { id: 1, name: "Start", description: "Submission Requirements" },
  { id: 2, name: "Upload", description: "Manuscript Files" },
  { id: 3, name: "Metadata", description: "Article Details" },
  { id: 4, name: "Confirm", description: "Review and Finalize" },
];

export default function SubmissionForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { subdomain } = useParams() as { subdomain: string };
  const router = useRouter();
  
  // Form State
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    if (!title || !abstract || !file) {
      setError("Please fill in all required fields and upload a manuscript.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("abstract", abstract);
    formData.append("manuscript", file);
    formData.append("authorId", "user_1"); // Mocked for now

    try {
      const result = await submitArticle(subdomain, formData);
      if (result.success) {
        setCurrentStep(4);
      }
    } catch (err: any) {
      setError(err.message || "Failed to submit article.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Stepper */}
      <nav aria-label="Progress" className="mb-12">
        <ol className="flex items-center">
          {steps.map((step, idx) => (
            <li key={step.name} className={cn(idx !== steps.length - 1 ? "pr-8 sm:pr-20 w-full" : "", "relative")}>
              {step.id < currentStep ? (
                <>
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-indigo-600" />
                  </div>
                  <button
                    onClick={() => setCurrentStep(step.id)}
                    className="relative flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-700 transition-colors"
                  >
                    <Check className="h-6 w-6 text-white" aria-hidden="true" />
                    <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-max text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {step.name}
                    </span>
                  </button>
                </>
              ) : step.id === currentStep ? (
                <>
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-slate-200" />
                  </div>
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-600 bg-white" aria-current="step">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" aria-hidden="true" />
                    <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-max text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {step.name}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-slate-200" />
                  </div>
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-200 bg-white hover:border-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-transparent" aria-hidden="true" />
                    <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-max text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {step.name}
                    </span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Form Content */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-premium p-10 min-h-[500px] flex flex-col">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3">
            <Info className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6 flex-1">
            <h2 className="text-2xl font-bold text-slate-900">Submission Requirements</h2>
            <p className="text-slate-600 leading-relaxed">
              Before you begin, please ensure that your manuscript meets the following criteria:
            </p>
            <ul className="space-y-4">
              <RequirementItem label="The submission has not been previously published nor is it before another journal for consideration." />
              <RequirementItem label="The submission file is in Microsoft Word or PDF document file format." />
              <RequirementItem label="Where available, URLs for the references have been provided." />
              <RequirementItem label="The text is single-spaced; uses a 12-point font; employs italics, rather than underlining." />
            </ul>
            <div className="pt-8 mt-auto">
              <button
                onClick={() => setCurrentStep(2)}
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 group"
              >
                Agree and Continue
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-8 text-center flex-1 flex flex-col justify-center">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Upload className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Upload Manuscript</h2>
              <p className="text-slate-500 mt-2">Upload your primary article file (Word or PDF).</p>
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              accept=".pdf,.doc,.docx"
            />

            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-3xl p-12 transition-all cursor-pointer group",
                file ? "border-emerald-400 bg-emerald-50/30" : "border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30"
              )}
            >
              <FileText className={cn("w-12 h-12 mx-auto mb-4", file ? "text-emerald-500" : "text-slate-300 group-hover:text-indigo-400")} />
              <p className="text-slate-600 font-medium">
                {file ? file.name : "Click to upload or drag and drop"}
              </p>
              <p className="text-xs text-slate-400 mt-1">Maximum file size: 20MB</p>
            </div>

            <div className="flex gap-4 pt-8 mt-auto">
              <button 
                onClick={() => setCurrentStep(1)}
                className="flex-1 px-8 py-4 bg-white text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all"
              >
                Back
              </button>
              <button 
                onClick={() => setCurrentStep(3)}
                disabled={!file}
                className="flex-1 px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:shadow-none hover:bg-indigo-700 transition-all"
              >
                Next Step
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6 flex-1">
            <h2 className="text-2xl font-bold text-slate-900">Article Metadata</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Enter the article title..."
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-tight">Abstract</label>
                <textarea 
                  rows={6}
                  value={abstract}
                  onChange={(e) => setAbstract(e.target.value)}
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                  placeholder="Enter the article abstract..."
                />
              </div>
            </div>

            <div className="flex gap-4 pt-8 mt-auto">
              <button 
                onClick={() => setCurrentStep(2)}
                className="flex-1 px-8 py-4 bg-white text-slate-600 font-bold rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all"
              >
                Back
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting || !title || !abstract}
                className="flex-1 px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:shadow-none hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? "Submitting..." : "Submit Article"}
              </button>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center animate-bounce">
              <Check className="w-12 h-12 stroke-[3]" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Submission Complete!</h2>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                Your manuscript has been successfully submitted to the editorial board. You will receive an email confirmation shortly.
              </p>
            </div>
            <button 
              onClick={() => router.push(`/${subdomain}/dashboard/author`)}
              className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function RequirementItem({ label }: { label: string }) {
  return (
    <li className="flex gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/50">
      <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
        <Check className="w-3 h-3 text-emerald-600" />
      </div>
      <span className="text-sm text-slate-700 leading-relaxed">{label}</span>
    </li>
  );
}
