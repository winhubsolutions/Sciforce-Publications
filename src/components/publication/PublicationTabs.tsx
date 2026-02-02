"use client";

import { useState } from "react";
import PublicationIssuePanel from "./PublicationIssuePanel";
import PublicationTitleAbstractPanel from "./PublicationTitleAbstractPanel";
import PublicationContributorsPanel from "./PublicationContributorsPanel";
import PublicationMetadataPanel from "./PublicationMetadataPanel";
import PublicationReferencesPanel from "./PublicationReferencesPanel";
import PublicationGalleysPanel from "./PublicationGalleysPanel";
import PublicationPermissionsPanel from "./PublicationPermissionsPanel";
import PublicationIdentifiersPanel from "./PublicationIdentifiersPanel";

interface PublicationTabsProps {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  submission: any;
  journal?: any;
  issues: any[];
  sections: any[];
  onUpdate?: () => void;
}

const TABS = [
  { id: "title", label: "Title & Abstract" },
  { id: "contributors", label: "Contributors" },
  { id: "metadata", label: "Metadata" },
  { id: "references", label: "References" },
  { id: "identifiers", label: "Identifiers" },
  { id: "galleys", label: "Galleys" },
  { id: "permissions", label: "Permissions & Disclosure" },
  { id: "issue", label: "Issue" },
];

export default function PublicationTabs({ submission, journal, issues, sections, onUpdate = () => {} }: PublicationTabsProps) {
  const [activeTab, setActiveTab] = useState("issue");

  return (
    <div className="flex flex-col md:flex-row min-h-[600px] border border-[#ddd] bg-white text-[#333]">
      {/* Left Sidebar Navigation - Vertical Tabs Style */}
      <div className="w-full md:w-56 flex-shrink-0 border-r border-[#ddd] bg-[#f8f8f8]">
        <nav className="flex flex-col">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-left px-5 py-3 text-[13px] font-bold border-b border-[#ddd] transition-all
                ${activeTab === tab.id 
                  ? "bg-white text-[#333] border-l-4 border-l-[#007ab2] px-4" 
                  : "text-[#666] hover:bg-[#eee] hover:text-[#333]"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 p-8">
        {activeTab === "issue" && (
          <PublicationIssuePanel 
            submission={submission}
            issues={issues}
            sections={sections}
            onUpdate={onUpdate}
          />
        )}
        {activeTab === "title" && (
            <PublicationTitleAbstractPanel submission={submission} onUpdate={onUpdate} />
        )}
        {activeTab === "contributors" && (
            <PublicationContributorsPanel submission={submission} onUpdate={onUpdate} />
        )}
        {activeTab === "metadata" && (
            <PublicationMetadataPanel submission={submission} onUpdate={onUpdate} />
        )}
        {activeTab === "references" && (
            <PublicationReferencesPanel submission={submission} onUpdate={onUpdate} />
        )}
        {activeTab === "identifiers" && (
            <PublicationIdentifiersPanel submission={submission} journal={journal} onUpdate={onUpdate} />
        )}
        {activeTab === "galleys" && (
            <PublicationGalleysPanel submission={submission} onUpdate={onUpdate} />
        )}
        {activeTab === "permissions" && (
            <PublicationPermissionsPanel submission={submission} onUpdate={onUpdate} />
        )}
      </div>
    </div>
  );
}
