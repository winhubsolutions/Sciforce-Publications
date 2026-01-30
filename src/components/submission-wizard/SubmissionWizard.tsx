"use client";

import { useState } from "react";
import { CheckCircle, FileText, Upload, BookOpen } from "lucide-react";
import StepStart from "./StepStart";
import StepUpload from "./StepUpload";
import StepMetadata from "./StepMetadata";
import StepConfirmation from "./StepConfirmation";
import StepComplete from "./StepComplete";

interface SubmissionWizardProps {
  journalId: string;
}

export interface WizardData {
  requirementsChecked: boolean;
  fileId: string | null;
  fileName?: string | null;
  title: string;
  abstract: string;
  keywords: string[];
}

export default function SubmissionWizard({ journalId }: SubmissionWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  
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
      <div className="bg-slate-50 border-b border-slate-200 p-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 w-full h-0.5 bg-slate-200 -z-10" />
          {steps.map((step) => {
             const Icon = step.icon;
             const isActive = step.id === currentStep;
             const isCompleted = step.id < currentStep;
             
             return (
               <div key={step.id} className="flex flex-col items-center gap-2 bg-slate-50 px-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    isActive 
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200" 
                      : isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "bg-white border-slate-300 text-slate-400"
                  }`}>
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wider ${isActive ? "text-indigo-600" : "text-slate-500"}`}>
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
             onNext={nextStep} 
             data={data} 
             updateData={(d) => setData({...data, ...d})} 
           />
        )}
        {currentStep === 2 && (
           <StepUpload 
             onNext={nextStep} 
             onBack={prevStep}
             journalId={journalId}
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
             onNext={(id) => {
                setSubmissionId(id);
                nextStep();
             }}
             onBack={prevStep}
             data={data}
             journalId={journalId}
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
