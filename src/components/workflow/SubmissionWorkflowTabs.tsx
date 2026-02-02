"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ReviewerAssignmentModal from "./modals/ReviewerAssignmentModal";
import RecordDecisionModalComponent from "@/components/submissions/RecordDecisionModal";
import SchedulePublicationModal from "@/components/submissions/SchedulePublicationModal";
import CancelCopyeditingModal from "@/components/submissions/CancelCopyeditingModal";
import CopyeditingStage from "./CopyeditingStage";
import DiscussionsManager from "./DiscussionsManager";
import SubmissionFilesManager from "./SubmissionFilesManager";
import ParticipantsPanel from "./ParticipantsPanel";
import PublicationTabs from "../publication/PublicationTabs";
import ActivityLogModal from "./modals/ActivityLogModal";
import ReviewDetailsModal from "./modals/ReviewDetailsModal";
import SubmissionMetadataModal from "./modals/SubmissionMetadataModal";
import AiInsightsPanel from "./AiInsightsPanel";
import PlagiarismPanel from "./PlagiarismPanel";
import { Users, HelpCircle, DollarSign } from "lucide-react";

export interface SubmissionFile {
  id: string;
  fileStage: string;
  path: string;
  originalName: string | null;
  createdAt?: string | Date | null;
  type: string;
  mimeType: string | null;
  revision: number;
}

interface ReviewAssignment {
  id: string;
  status: string;
  reviewer?: {
    fullName: string;
  } | null;
  reviewRoundId?: string | null;
  reviewMethod?: string | null;
}

interface ReviewRound {
  id: string;
  round: number;
  status?: string | null;
}

interface SubmissionData {
  id: string;
  journalId: string;
  title: string;
  abstract: string;
  doi: string | null;
  author?: {
    fullName: string;
    email: string;
  } | null;
  dateSubmitted: Date | string;
  status: string;
  stage?: string;
  sectionId?: string | null;
  payments?: any[];
  files?: any[] | SubmissionFile[];
  reviews?: any[] | ReviewAssignment[];
  reviewRounds?: any[] | ReviewRound[];
}

interface WorkflowTabsProps {
  submission: SubmissionData;
  journal?: any;
  issues?: { id: string }[];
  sections?: { id: string; title: string }[];
  apcSettings?: any;
}

type WorkflowMainTab = "workflow" | "publication";
type StageTabId = "submission" | "review" | "copyediting" | "production";

export default function SubmissionWorkflowTabs({
  submission,
  journal,
  issues = [],
  sections = [],
  apcSettings
}: WorkflowTabsProps) {
  const [mainTab, setMainTab] = useState<WorkflowMainTab>("workflow");
  const [activeTab, setActiveTab] = useState<StageTabId>(
    (submission.stage?.toLowerCase() as StageTabId) || "submission",
  );

  const STAGE_ORDER: StageTabId[] = [
    "submission",
    "review",
    "copyediting",
    "production",
  ];
  const currentStageIndex = STAGE_ORDER.indexOf(
    (submission.stage?.toLowerCase() as StageTabId) || "submission",
  );
  const activeStageIndex = STAGE_ORDER.indexOf(activeTab);
  const isFutureStage = activeStageIndex > currentStageIndex;

  // Determine the latest round number to set as active default
  const latestRound =
    submission.reviewRounds && submission.reviewRounds.length > 0
      ? Math.max(...submission.reviewRounds.map((r) => r.round))
      : 1;

  const [activeReviewRound, setActiveReviewRound] = useState(latestRound);
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isCancelCopyeditingOpen, setIsCancelCopyeditingOpen] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [isMetadataModalOpen, setIsMetadataModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [isReviewDetailsOpen, setIsReviewDetailsOpen] = useState(false);

  // Status mapping for stage colors (from images)
  const getStageColorClass = (tabId: StageTabId) => {
    if (tabId === activeTab) {
      if (tabId === "copyediting") return "active";
      return "active";
    }
    return "";
  };

  const router = useRouter();

  const handleRefresh = () => {
    router.refresh();
  };

  return (
    <div className="flex flex-col">
      {/* 1. Main Tab Navigation (Workflow / Publication) - Above the container */}
      <div className="ojs-main-nav">
        <button
          onClick={() => setMainTab("workflow")}
          className={`ojs-main-tab ${mainTab === "workflow" ? "active" : ""}`}
        >
          Workflow
        </button>
        <button
          onClick={() => setMainTab("publication")}
          className={`ojs-main-tab ${mainTab === "publication" ? "active" : ""}`}
        >
          Publication
        </button>
      </div>

      {/* 2. Main White Container */}
      <div className="ojs-workflow-container">
        {mainTab === "publication" ? (
          <div className="p-10">
            <PublicationTabs
              submission={submission}
              journal={journal}
              issues={issues}
              sections={sections}
            />
          </div>
        ) : (
          <div className="flex flex-col">
            {/* 3. Stage Navigation Bar - At top of container */}
            <div className="ojs-stage-nav">
              <div className="ojs-stage-tabs-flex">
                <StageNavButton
                  id="submission"
                  onClick={setActiveTab}
                  label="Submission"
                  colorClass={getStageColorClass("submission")}
                />
                <StageNavButton
                  id="review"
                  onClick={setActiveTab}
                  label="Review"
                  colorClass={getStageColorClass("review")}
                />
                <StageNavButton
                  id="copyediting"
                  onClick={setActiveTab}
                  label="Copyediting"
                  colorClass={getStageColorClass("copyediting")}
                />
                <StageNavButton
                  id="production"
                  onClick={setActiveTab}
                  label="Production"
                  colorClass={getStageColorClass("production")}
                />
              </div>
              <button className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-[var(--ojs-primary)] transition-colors uppercase tracking-widest hidden md:flex pr-10">
                <HelpCircle className="w-4 h-4" />
                Help
              </button>
            </div>

            {/* 4. Internal Layout Grid */}
            <div className="flex flex-col lg:flex-row gap-0 items-stretch">
              {/* Main Content Area (Left) */}
              <div className="ojs-main-content">
                <div className="ojs-stage-content">
                  {isFutureStage && (
                    <div className="mb-6 bg-amber-50 border border-amber-200 p-4 rounded-md flex items-start gap-3">
                      <div className="w-5 h-5 bg-amber-600 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0 mt-0.5">
                        !
                      </div>
                      <div className="space-y-1">
                        <p className="text-[13px] font-bold text-amber-900">
                          This stage has not been initiated.
                        </p>
                        <p className="text-[12px] text-amber-700 leading-tight">
                          This stage of the workflow remains inactive until a
                          decision is made to move the submission here from the
                          previous stage.
                        </p>
                      </div>
                    </div>
                  )}

                  {activeTab === "submission" && (
                    <SubmissionStage
                      submission={submission}
                      onRefresh={handleRefresh}
                    />
                  )}
                  {activeTab === "review" && !isFutureStage && (
                    <ReviewStage
                      submission={submission}
                      activeRound={activeReviewRound}
                      setActiveRound={setActiveReviewRound}
                      onViewReview={(rev) => {
                          setSelectedReview(rev);
                          setIsReviewDetailsOpen(true);
                      }}
                      onRefresh={handleRefresh}
                    />
                  )}
                  {activeTab === "copyediting" && !isFutureStage && (
                    <CopyeditingStage
                      submissionId={submission.id}
                      files={(submission.files || []) as any}
                      currentUserId="current-user-id"
                    />
                  )}
                  {activeTab === "production" && !isFutureStage && (
                    <ProductionStage
                      submission={submission}
                      apcSettings={apcSettings}
                      onRefresh={handleRefresh}
                    />
                  )}
                </div>
              </div>

              {/* Sidebar Column (Right) */}
              <div className="ojs-sidebar">
                {/* Actions Panel */}
                <div className="ojs-box">
                  <div className="ojs-box-header">Actions</div>
                  <div className="p-4 space-y-3">
                    {activeTab === "copyediting" ? (
                      <>
                        <button
                          disabled={isFutureStage}
                          className="w-full ojs-btn ojs-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Send To Production
                        </button>
                        <button
                          onClick={() => setIsCancelCopyeditingOpen(true)}
                          className="w-full ojs-btn bg-white border-slate-200 text-pink-600 hover:bg-pink-50 font-bold"
                        >
                          Cancel Copyediting
                        </button>
                      </>
                    ) : activeTab === "production" ? (
                      <>
                        <button
                          onClick={() => setIsScheduleModalOpen(true)}
                          className="w-full ojs-btn ojs-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={isFutureStage}
                        >
                          Schedule For Publication
                        </button>
                        <button className="w-full ojs-btn ojs-btn-secondary">
                          Send to Copyediting
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setIsDecisionModalOpen(true)}
                          className="w-full ojs-btn ojs-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={isFutureStage}
                        >
                          Record Decision
                        </button>

                        {activeTab === "submission" && (
                          <button
                            onClick={() => setIsDecisionModalOpen(true)}
                            className="w-full ojs-btn ojs-btn-secondary"
                          >
                            Send to Review
                          </button>
                        )}
                      </>
                    )}
                    <div className="pt-2 space-y-1 border-t border-slate-100">
                      <button
                        onClick={() => setIsActivityLogOpen(true)}
                        className="w-full text-left px-3 py-2 text-[12px] font-semibold text-slate-600 hover:text-[var(--ojs-primary)] hover:bg-slate-50 rounded-md transition-all"
                      >
                        Editorial History
                      </button>
                      <button
                        onClick={() => setIsMetadataModalOpen(true)}
                        className="w-full text-left px-3 py-2 text-[12px] font-semibold text-slate-600 hover:text-[var(--ojs-primary)] hover:bg-slate-50 rounded-md transition-all"
                      >
                        Submission Metadata
                      </button>
                    </div>
                  </div>
                </div>

                {/* Participants Panel */}
                <ParticipantsPanel
                  submissionId={submission.id}
                  journalId={submission.journalId}
                />

                {/* AI & Integrity Panel */}
                <div className="space-y-4">
                  <AiInsightsPanel submissionId={submission.id} />
                  <PlagiarismPanel submissionId={submission.id} />
                </div>

                {/* Submission ID */}
                <div className="pt-4 flex items-center justify-between px-1 text-slate-400">
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Submission ID
                  </span>
                  <span className="text-[11px] font-mono">
                    {submission.id.slice(0, 8)}...
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <RecordDecisionModalComponent
        isOpen={isDecisionModalOpen}
        onClose={() => setIsDecisionModalOpen(false)}
        submissionId={submission.id}
        submissionTitle={submission.title}
        authorName={submission.author?.fullName}
        journalId={submission.journalId}
        journalName={journal?.name}
        stage={
          activeTab.toUpperCase() as
            | "SUBMISSION"
            | "REVIEW"
            | "COPYEDITING"
            | "PRODUCTION"
        }
        round={activeTab === "review" ? activeReviewRound : 1}
      />

      <SchedulePublicationModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        submissionId={submission.id}
        journalId={submission.journalId}
      />

      <ActivityLogModal
        isOpen={isActivityLogOpen}
        onClose={() => setIsActivityLogOpen(false)}
        submissionId={submission.id}
      />

      <SubmissionMetadataModal
        isOpen={isMetadataModalOpen}
        onClose={() => setIsMetadataModalOpen(false)}
        submission={submission}
      />

      <CancelCopyeditingModal
        submissionId={submission.id}
        isOpen={isCancelCopyeditingOpen}
        onClose={() => {
          setIsCancelCopyeditingOpen(false);
          handleRefresh();
        }}
        stage={submission.stage as "SUBMISSION" | "REVIEW" | "COPYEDITING" | "PRODUCTION"}
      />

      <ReviewDetailsModal
        isOpen={isReviewDetailsOpen}
        onClose={() => setIsReviewDetailsOpen(false)}
        review={selectedReview}
      />
    </div>
  );
}

function StageNavButton({
  id,
  onClick,
  label,
  colorClass,
}: {
  id: StageTabId;
  onClick: (id: StageTabId) => void;
  label: string;
  colorClass: string;
}) {
  return (
    <button
      onClick={() => onClick(id)}
      className={`ojs-stage-tab ${colorClass}`}
    >
      {label}
    </button>
  );
}

function SubmissionStage({
  submission,
  onRefresh,
}: {
  submission: SubmissionData;
  onRefresh: () => void;
}) {
  return (
    <div className="space-y-12">
      <SubmissionFilesManager
        submissionId={submission.id}
        files={(submission.files || []).filter((f) => f.fileStage === "SUBMISSION")}
        title="Submission Files"
        onRefresh={onRefresh}
      />
      <DiscussionsManager
        submissionId={submission.id}
        currentUserId="current-user-id"
        stage="SUBMISSION"
        title="Pre-Review Discussions"
      />
    </div>
  );
}

function ReviewStage({
  submission,
  activeRound,
  setActiveRound,
  onViewReview,
  onRefresh,
}: {
  submission: SubmissionData;
  activeRound: number;
  setActiveRound: (r: number) => void;
  onViewReview: (review: any) => void;
  onRefresh: () => void;
}) {
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Sort rounds by number
  const rounds = [...(submission.reviewRounds || [])].sort(
    (a, b) => a.round - b.round,
  );

  // If no rounds exist yet, show default Round 1
  const displayRounds: ReviewRound[] =
    rounds.length > 0 ? rounds : [{ id: "default", round: 1 }];

  // Filter reviewers for the active round
  const activeRoundData = rounds.find((r) => r.round === activeRound);
  const roundReviewers = (submission.reviews || []).filter((r) =>
    activeRoundData ? r.reviewRoundId === activeRoundData.id : true,
  );

  return (
    <div className="space-y-6">
      {/* Round Selection Tabs (OJS Style) */}
      <div className="flex border-b border-slate-200 bg-slate-50/50 -mx-10 px-10">
        {displayRounds.map((r) => (
          <button
            key={r.id}
            onClick={() => setActiveRound(r.round)}
            className={`px-8 py-3.5 text-[12px] font-bold transition-all border-b-2 relative ${
              activeRound === r.round
                ? "border-[var(--ojs-primary)] text-[var(--ojs-primary)] bg-white"
                : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            ROUND {r.round}
          </button>
        ))}
        <button className="px-6 py-3.5 text-[var(--ojs-primary)] text-[12px] font-bold hover:bg-white transition-colors uppercase tracking-widest">
          + New Review Round
        </button>
      </div>

      <div className="space-y-12 pt-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[14px] font-bold text-[#333]">Reviewers</span>
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="ojs-btn-link"
            >
              + Add Reviewer
            </button>
          </div>
          <div className="ojs-box mb-0 overflow-hidden">
            <table className="w-full">
              <tbody className="divide-y divide-slate-100">
                {roundReviewers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-0">
                      <div className="empty-state">
                        <Users className="empty-state-icon" />
                        <p className="empty-state-text">
                          No reviewers have been assigned for this round.
                        </p>
                        <button
                          onClick={() => setIsAssignModalOpen(true)}
                          className="ojs-btn-link mt-2"
                        >
                          + Add Reviewer
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  roundReviewers.map((review: ReviewAssignment) => (
                    <tr
                      key={review.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-[var(--ojs-primary)]" />
                          <span className="font-bold text-slate-800">
                            {review.reviewer?.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 uppercase text-[10px] font-black tracking-tight align-middle">
                        {review.reviewMethod?.replace("_", " ") || "Double Blind"}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <span className="pkpBadge pkpBadge--primary">
                          {review.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right align-middle">
                        <button 
                            onClick={() => onViewReview(review)}
                            className="ojs-btn-link"
                        >
                            Read Review
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <SubmissionFilesManager
          submissionId={submission.id}
          files={(submission.files || []).filter(
            (f) =>
              f.fileStage === "REVIEW_ATTACHMENT" ||
              f.fileStage === "SUBMISSION",
          )}
          stage="REVIEW"
          title="Review Files"
          onRefresh={onRefresh}
        />

        <DiscussionsManager
          submissionId={submission.id}
          currentUserId="current-user-id"
          stage="REVIEW"
          title="Reviewer Discussions"
        />
      </div>

      <ReviewerAssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        submissionId={submission.id}
        journalId={submission.journalId}
        round={activeRound}
      />
    </div>
  );
}

function ProductionStage({
  submission,
  apcSettings,
  onRefresh,
}: {
  submission: SubmissionData;
  apcSettings?: any;
  onRefresh: () => void;
}) {
  const hasApc = apcSettings?.apc_amount > 0;
  const isPaid = submission.payments?.some(p => p.status === 'COMPLETED');
  const isRequested = submission.payments?.some(p => p.status === 'PENDING');

  return (
    <div className="space-y-12">
      {hasApc && (
        <div className="ojs-box p-6 bg-slate-50 border-slate-200">
           <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-[14px] font-bold text-slate-800">Financials: Article Processing Charge</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Payment is required before final publication.</p>
              </div>
              <div className="flex items-center gap-2">
                {isPaid ? (
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase tracking-widest rounded-full">
                    Paid & Cleared
                  </span>
                ) : isRequested ? (
                  <span className="px-3 py-1 bg-orange-50 text-orange-700 border border-orange-100 text-[10px] font-black uppercase tracking-widest rounded-full">
                    Payment Requested
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-black uppercase tracking-widest rounded-full">
                    Not Requested
                  </span>
                )}
              </div>
           </div>
           
           <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-[#007ab2]" />
                 </div>
                 <div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">APC Amount</div>
                    <div className="text-xl font-black text-slate-800">
                       {apcSettings?.apc_currency || 'USD'} ${apcSettings?.apc_amount?.toFixed(2)}
                    </div>
                 </div>
              </div>
              
              {!isPaid && !isRequested && (
                <button className="ojs-btn ojs-btn-primary">
                   Request Payment
                </button>
              )}
              {isRequested && (
                <div className="flex gap-2">
                  <button className="ojs-btn ojs-btn-secondary">Resend Invoice</button>
                  <button className="ojs-btn bg-emerald-600 text-white hover:bg-emerald-700 border-none font-bold">Mark as Paid</button>
                </div>
              )}
           </div>
        </div>
      )}

      <SubmissionFilesManager
        submissionId={submission.id}
        files={(submission.files || []).filter((f) => f.fileStage === "PRODUCTION")}
        stage="PRODUCTION"
        title="Production Ready Files"
        onRefresh={onRefresh}
      />
      <DiscussionsManager
        submissionId={submission.id}
        currentUserId="current-user-id"
        stage="PRODUCTION"
        title="Production Discussions"
      />
    </div>
  );
}
