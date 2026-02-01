"use client";

import { useEffect, useRef } from "react";

interface StatTrackerProps {
  journalId: string;
  submissionId?: string;
  fileId?: string;
  type: "ABSTRACT_VIEW" | "FILE_DOWNLOAD" | "ISSUE_VIEW" | "JOURNAL_HOME" | "STATIC_PAGE_VIEW" | "ANNOUNCEMENTS";
}

export default function StatTracker({ journalId, submissionId, fileId, type }: StatTrackerProps) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    const track = async () => {
      try {
        await fetch("/api/stats/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            journalId,
            submissionId,
            fileId,
            type,
          }),
        });
      } catch (error) {
        console.error("Failed to track view:", error);
      }
    };

    // Delay slightly to ensure it's a real view and not just a quick pulse
    const timer = setTimeout(track, 2000);
    return () => clearTimeout(timer);
  }, [journalId, submissionId, fileId, type]);

  return null; // Invisible component
}
