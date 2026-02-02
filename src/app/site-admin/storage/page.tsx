import StorageManagerClient from "@/components/admin/StorageManagerClient";

export const metadata = {
  title: "Storage Manager | SciForce OJS",
  description: "Advanced filesystem management and diagnostics for Super Admins.",
};

export default function StorageManagerPage() {
  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#f8fafc]">
      <StorageManagerClient />
    </div>
  );
}
