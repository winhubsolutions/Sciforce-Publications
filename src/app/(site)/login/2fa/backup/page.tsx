"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, Key } from "lucide-react";

export default function BackupCodePage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 12) {
      setError("Please enter a valid backup code");
      return;
    }
    // Verify backup code logic here
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#ddd] shadow-sm">
          {/* Header */}
          <div className="px-6 py-4 bg-[#eee] border-b border-[#ddd]">
            <div className="flex items-center gap-3">
              <Key className="w-6 h-6 text-[#007ab2]" />
              <div>
                <h1 className="text-xl font-bold text-[#333]">Use Backup Code</h1>
                <p className="text-sm text-[#666] mt-1">
                  Enter one of your backup codes
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
            <div className="bg-[#fff3e0] border border-[#ff9800] p-3 mb-4">
              <p className="text-xs text-[#666]">
                ⚠️ Each backup code can only be used once. After using a code, it will be invalidated.
              </p>
            </div>

            <div>
              <label htmlFor="backupCode" className="block text-sm font-semibold text-[#333] mb-2">
                Backup Code
              </label>
              <input
                type="text"
                id="backupCode"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setError("");
                }}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-3 py-3 border border-[#ccc] text-center text-lg font-mono tracking-wider focus:border-[#007ab2] focus:outline-none"
                autoFocus
                required
              />
              <p className="text-xs text-[#666] mt-2">
                Format: XXXX-XXXX-XXXX
              </p>
              {error && (
                <p className="text-xs text-red-600 mt-2">{error}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#007ab2] text-white text-sm font-semibold hover:bg-[#005a8e] transition-colors"
            >
              Verify Backup Code
            </button>

            <div className="text-center pt-4 border-t border-[#ddd]">
              <Link href="/login/2fa" className="text-sm text-[#007ab2] hover:underline font-semibold">
                ← Use authenticator app instead
              </Link>
            </div>
          </form>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#f9f9f9] border-t border-[#ddd]">
            <p className="text-xs text-[#666] mb-2">
              Lost all access to your account?
            </p>
            <Link href="/contact" className="text-sm text-[#007ab2] hover:underline font-semibold">
              Contact support for assistance
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
