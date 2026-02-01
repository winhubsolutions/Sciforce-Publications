"use client";

import SubmissionFilesManager from "./SubmissionFilesManager";
import DiscussionsManager from "./DiscussionsManager";
import { SubmissionFile } from "./SubmissionWorkflowTabs";

interface CopyeditingStageProps {
  submissionId: string;
  files: SubmissionFile[];
  currentUserId: string;
}

export default function CopyeditingStage({ submissionId, files, currentUserId }: CopyeditingStageProps) {
  const draftFiles = files.filter(f => f.fileStage === "COPYEDITING_DRAFT" || f.fileStage === "SUBMISSION"); 
  const copyeditedFiles = files.filter(f => f.fileStage === "COPYEDITED");

  return (
    <div className="space-y-12">
        {/* Draft Files */}
        <SubmissionFilesManager 
             submissionId={submissionId}
             files={draftFiles}
             stage="COPYEDITING_DRAFT"
             title="Draft Files"
        />

        {/* Copyediting Discussions */}
        <DiscussionsManager 
             submissionId={submissionId}
             currentUserId={currentUserId}
             stage="COPYEDITING"
             title="Copyediting Discussions"
        />

        {/* Copyedited Files */}
        <SubmissionFilesManager 
             submissionId={submissionId}
             files={copyeditedFiles}
             stage="COPYEDITED"
             title="Copyedited"
        />
    </div>
  );
}
