import { redirect } from "next/navigation";

export default async function SettingsPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  redirect(`/${subdomain}/dashboard/editor/settings/journal`);
}
