import { ReactNode } from "react";
import { Metadata } from "next";
import { getJournalBySubdomain } from "@/lib/journal";
import Providers from "@/components/Providers";

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ subdomain: string }> 
}): Promise<Metadata> {
  const { subdomain } = await params;
  const journal = await getJournalBySubdomain(subdomain);

  if (!journal) {
    return {
      title: "Journal Not Found",
    };
  }

  const icons: Metadata["icons"] = [];
  if (journal.faviconUrl) {
    icons.push({
      rel: "icon",
      url: journal.faviconUrl,
    });
  } else {
    icons.push({
      rel: "icon",
      url: "/favicon.ico",
    });
  }

  return {
    title: {
      default: journal.name,
      template: `%s | ${journal.name}`,
    },
    description: journal.description,
    icons: icons,
  };
}

/**
 * Main journal layout - handles both public and dashboard pages
 * This root layout is now a pass-through to let child groups handle their own styling
 */
export default function JournalLayout({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>;
}
