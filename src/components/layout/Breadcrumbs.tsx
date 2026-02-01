"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";

interface BreadcrumbItem {
  label: string;
  href: string;
}

export default function Breadcrumbs({ subdomain }: { subdomain: string }) {
  const pathname = usePathname();
  
  // Logic to parse pathname into crumbs
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: BreadcrumbItem[] = [];
  
  let currentPath = "";
  segments.forEach((segment) => {
    currentPath += `/${segment}`;
    
    // Humanize segments for OJS
    let label = segment.charAt(0).toUpperCase() + segment.slice(1);
    
    if (segment === subdomain) label = "Journal";
    if (segment === "dashboard") label = "Dashboard";
    if (segment === "editor") label = "Editorial";
    if (segment === "submission") label = "Submission";
    if (segment === "website") label = "Website Settings";
    if (segment === "workflow") label = "Workflow Settings";
    if (segment === "distribution") label = "Distribution Settings";
    if (segment === "users") label = "Users & Roles";
    if (segment === "journal") label = "Journal Settings";
    if (segment === "issues") label = "Issues & Volumes";
    
    // UUID-like segments should be "View Article" or ID
    if (segment.length > 20) {
      if (pathname.includes('/submission/')) label = "Submission Detail";
      else if (pathname.includes('/issues/')) label = "Issue Management";
      else label = `ID: ${segment.slice(-6).toUpperCase()}`;
    }

    crumbs.push({ label, href: currentPath });
  });

  return (
    <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-6 border-b border-slate-200 pb-2">
      <Link 
        href={pathname.includes('/author') ? `/dashboard/author` : `/dashboard/editor`} 
        className="hover:text-[#007ab2] transition-colors flex items-center gap-1"
      >
         <Home className="w-3 h-3" /> Dashboard
      </Link>
      
      {crumbs.slice(2).map((crumb, i) => (
        <div key={crumb.href} className="flex items-center gap-2">
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <Link 
            href={crumb.href} 
            className={`hover:text-[#007ab2] transition-colors ${i === crumbs.length - 3 ? 'text-slate-600' : ''}`}
          >
            {crumb.label}
          </Link>
        </div>
      ))}
    </nav>
  );
}
