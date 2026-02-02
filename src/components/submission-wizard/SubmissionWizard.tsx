"use client";

import { useState } from "react";
import { CheckCircle, FileText, Upload, BookOpen } from "lucide-react";
import StepStart from "./StepStart";
import StepUpload from "./StepUpload";
import StepMetadata from "./StepMetadata";
import StepConfirmation from "./StepConfirmation";
import StepComplete from "./StepComplete";
import { createDraftSubmission } from "@/app/actions/submission-actions";

interface SubmissionWizardProps {
  journalId: string;
  settings?: {
    authorGuidelines?: string;
    submissionChecklist?: string[];
  };
}

export interface WizardData {
  requirementsChecked: boolean;
  fileId: string | null;
  fileName?: string | null;
  title: string;
  abstract: string;
  keywords: string[];
}

export default function SubmissionWizard({ journalId, settings }: SubmissionWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);
  
  // Create draft immediately or when moving past Step 1
  const ensureDraft = async () => {
     if (submissionId) return submissionId;
     setInitializing(true);
     try {
        const id = await createDraftSubmission(journalId);
        setSubmissionId(id);
        return id;
     } catch (e) {
        console.error("Failed to create draft", e);
        alert("Failed to initialize submission. Please try again.");
        return null;
     } finally {
        setInitializing(false);
     }
  };

  const handleStartNext = async () => {
      const id = await ensureDraft();
      if (id) nextStep();
  };
  // Shared state across steps
  const [data, setData] = useState<WizardData>({
    requirementsChecked: false,
    fileId: null,
    title: "",
    abstract: "",
    keywords: []
  });

  const nextStep = () => setCurrentStep(c => c + 1);
  const prevStep = () => setCurrentStep(c => c - 1);

  const steps = [
    { id: 1, label: "Start", icon: CheckCircle },
    { id: 2, label: "Upload Submission", icon: Upload },
    { id: 3, label: "Enter Metadata", icon: FileText },
    { id: 4, label: "Confirmation", icon: BookOpen },
    { id: 5, label: "Next Steps", icon: CheckCircle },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Step Indicator */}
      {/* Step Indicator */}
      <div className="bg-white border-b border-[#ddd] px-8 py-6">
        <div className="flex items-center justify-between relative max-w-3xl mx-auto">
          {/* Progress Line */}
          <div className="absolute left-0 top-4 w-full h-[2px] bg-[#e0e0e0] -z-10" />
          
          {steps.map((step) => {
             const isActive = step.id === currentStep;
             const isCompleted = step.id < currentStep;
             
             return (
               <div key={step.id} className="flex flex-col items-center gap-2 bg-white px-2 cursor-default">
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold border-[2px] transition-all relative
                    ${isActive 
                      ? "bg-[#007ab2] border-[#007ab2] text-white shadow-sm" 
                      : isCompleted
                        ? "bg-white border-[#007ab2] text-[#007ab2]"
                        : "bg-white border-[#ccc] text-[#999]"
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : step.id}
                  </div>
                  <span className={`text-[11px] uppercase tracking-wide font-bold ${isActive ? "text-[#007ab2]" : "text-[#777]"}`}>
                    {step.label}
                  </span>
               </div>
             )
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="p-8 min-h-[400px]">
        {currentStep === 1 && (
           <StepStart 
             onNext={handleStartNext} 
             data={data} 
             updateData={(d) => setData({...data, ...d})} 
             loading={initializing}
             settings={settings}
           />
        )}
        {currentStep === 2 && (
           <StepUpload 
             onNext={nextStep} 
             onBack={prevStep}
             journalId={journalId}
             submissionId={submissionId!} // Asserting non-null because handleStartNext ensures it
             data={data}
             updateData={(d) => setData({...data, ...d})}
           />
        )}
        {currentStep === 3 && (
           <StepMetadata 
             onNext={nextStep}
             onBack={prevStep} 
             data={data}
             updateData={(d) => setData({...data, ...d})}
           />
        )}
        {currentStep === 4 && (
           <StepConfirmation 
             onNext={async () => {
                 // Finalize calls server action usually, but step 4 handles it?
                 // Actually StepConfirmation logic usually just confirms. 
                 // We will verify StepConfirmation implementation in a moment.
                 nextStep();
             }}
             onBack={prevStep}
             data={data}
             submissionId={submissionId!}
           />
        )}
        {currentStep === 5 && (
            // Ensure proper passing if StepComplete expects id
           <StepComplete submissionId={submissionId!} />
        )}
      </div>
    </div>
  );
}
