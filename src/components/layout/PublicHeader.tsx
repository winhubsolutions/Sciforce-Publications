import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";

interface PublicHeaderProps {
  journal: {
    name: string;
    logoUrl?: string | null;
    issn?: string | null;
    publisher?: string | null;
    primaryColor?: string | null;
  };
}

export default async function PublicHeader({ journal }: PublicHeaderProps) {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-[#ddd]">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#333] mb-1">
              <Link href="/" className="hover:text-[#007ab2] flex items-center gap-4">
                {journal.logoUrl ? (
                  <Image src={journal.logoUrl} alt={journal.name} width={200} height={48} className="h-12 w-auto object-contain" />
                ) : (
                  journal.name
                )}
              </Link>
            </h1>
            <div className="text-xs text-[#666]">
              ISSN: {journal.issn || "N/A"} | {journal.publisher || "Publisher"}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link 
                  href="/dashboard"
                  className="text-sm text-[#007ab2] hover:underline font-semibold"
                >
                  Dashboard
                </Link>
                <span className="text-[#ccc]">|</span>
                <Link 
                  href="/dashboard/profile"
                  className="text-sm text-[#666] hover:text-[#333] font-semibold"
                >
                  {user.fullName.split(' ')[0]}
                </Link>
              </>
            ) : (
              <>
                <Link 
                  href="/login"
                  className="text-sm text-[#007ab2] hover:underline font-semibold"
                >
                  Login
                </Link>
                <span className="text-[#ccc]">|</span>
                <Link 
                  href="/register"
                  className="text-sm text-[#007ab2] hover:underline font-semibold"
                >
                  Register
                </Link>
              </>
            )}
            <Link 
              href="/dashboard/author/submit"
              className="ml-2 px-4 py-2 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
              style={{ backgroundColor: journal.primaryColor || '#007ab2' }}
            >
              Make a Submission
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
