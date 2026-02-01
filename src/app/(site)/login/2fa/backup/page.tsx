"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LifeBuoy, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { verifyLogin2FA } from "@/app/actions/auth-actions";

function BackupCodeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status, update } = useSession();
  
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 8) {
      setError("Please enter a valid backup code");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const userId = (session?.user as any)?.id;
      if (!userId) {
        setError("User session not found. Please log in again.");
        setLoading(false);
        return;
      }

      const result = await verifyLogin2FA(userId, code);
      if (result.success) {
        await update({ verified2FA: true });
        router.push(callbackUrl);
        router.refresh();
      } else {
        setError(result.error || "Invalid backup code");
        setLoading(false);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#007ab2]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#ddd] shadow-sm overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 bg-[#eee] border-b border-[#ddd]">
            <div className="flex items-center gap-3">
              <LifeBuoy className="w-8 h-8 text-[#007ab2]" />
              <div>
                <h1 className="text-xl font-bold text-[#333]">Recovery Access</h1>
                <p className="text-xs text-[#666] mt-1 font-medium bg-[#ddd] px-1.5 py-0.5 rounded-sm inline-block">
                  BACKUP CODES
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-8 space-y-6">
            <div className="text-center space-y-2">
              <p className="text-sm text-[#333] font-semibold">
                Enter a backup recovery code
              </p>
              <p className="text-xs text-[#666] leading-relaxed">
                Backup codes are 8-character alphanumeric codes you saved when setting up two-factor authentication. Each code can only be used once.
              </p>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                id="code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                  setError("");
                }}
                placeholder="ABC123XY"
                className="w-full px-4 py-4 border-2 border-[#ccc] text-center text-2xl font-mono font-bold tracking-[0.2em] focus:border-[#007ab2] focus:outline-none transition-colors placeholder:text-[#ddd]"
                autoFocus
                required
                disabled={loading}
              />
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
                  {error}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || code.length < 8}
              className="w-full px-4 py-3 bg-[#007ab2] text-white text-sm font-bold uppercase tracking-widest hover:bg-[#005a8e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying...
                </div>
              ) : (
                "Verify & Sign In"
              )}
            </button>

            <div className="text-center pt-6 border-t border-[#eee]">
              <p className="text-[10px] text-[#999] uppercase font-black tracking-widest mb-3">
                Remember your app?
              </p>
              <Link href="/login/2fa" className="text-sm text-[#007ab2] hover:text-[#005a8e] font-bold">
                Use authenticator app instead
              </Link>
            </div>
          </form>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#f9f9f9] border-t border-[#ddd] flex justify-between items-center">
            <Link href="/login" className="text-xs text-[#666] hover:text-[#333] font-semibold flex items-center gap-1">
              ← Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BackupCodePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#007ab2]" />
      </div>
    }>
      <BackupCodeContent />
    </Suspense>
  );
}
