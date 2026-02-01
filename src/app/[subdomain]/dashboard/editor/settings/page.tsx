// Force dynamic rendering to ensure fresh data
export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";

export default async function SettingsRoot({ params }: { params: Promise<{ subdomain: string }> }) {
  // Redirect to the first tab (Journal Settings)
  redirect(`/dashboard/editor/settings/journal`);
}
