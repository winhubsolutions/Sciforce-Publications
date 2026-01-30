import { redirect } from "next/navigation";

export default function DashboardDashboard() {
  // OJS usually lands you on the Submissions (editor) page by default
  redirect("/dashboard/editor");
}
