import { ReactNode } from "react";

/**
 * Main journal layout - handles both public and dashboard pages
 * This root layout is now a pass-through to let child groups handle their own styling
 */
export default function JournalLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
