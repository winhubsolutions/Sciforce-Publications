import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardRedirectPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // 1. If Site Admin, go to site-admin
  if (user.isSiteAdmin) {
    redirect("/site-admin");
  }

  // 2. If has roles in journals, redirect to the first one (or show a selector if we had one)
  if (user.roles && user.roles.length > 0) {
    const primaryRole = user.roles[0];
    const subdomain = primaryRole.journal.subdomain;
    const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
    
    // We must redirect to the absolute URL of the subdomain to ensure the cookie/session follows or is detected
    // Next.js redirect() works with absolute URLs
    redirect(`${protocol}://${subdomain}.${rootDomain}/dashboard`);
  }

  // 3. Fallback to root or a "no access" page
  redirect("/");
}
