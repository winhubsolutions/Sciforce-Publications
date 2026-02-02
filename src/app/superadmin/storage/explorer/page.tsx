import SuperAdminStorageExplorerClient from "@/components/admin/SuperAdminStorageExplorerClient";

export const metadata = {
  title: "Storage Explorer | Super Admin",
  description: "Advanced filesystem diagnostics and object browsing Node.",
};

export default function SuperAdminStorageExplorerPage() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <SuperAdminStorageExplorerClient />
    </div>
  );
}
