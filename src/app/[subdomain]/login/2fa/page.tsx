"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

export default function Verify2FAPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Please enter a 6-digit code");
      return;
    }
    // Verify code logic here
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#ddd] shadow-sm">
          {/* Header */}
          <div className="px-6 py-4 bg-[#eee] border-b border-[#ddd]">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-[#007ab2]" />
              <div>
                <h1 className="text-xl font-bold text-[#333]">Two-Factor Authentication</h1>
                <p className="text-sm text-[#666] mt-1">
                  Enter your authentication code
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
            <div>
              <label htmlFor="code" className="block text-sm font-semibold text-[#333] mb-2">
                Authentication Code
              </label>
              <input
                type="text"
                id="code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setError("");
                }}
                placeholder="000000"
                maxLength={6}
                className="w-full px-3 py-3 border border-[#ccc] text-center text-2xl font-mono tracking-widest focus:border-[#007ab2] focus:outline-none"
                autoFocus
                required
              />
              <p className="text-xs text-[#666] mt-2">
                Open your authenticator app and enter the 6-digit code
              </p>
              {error && (
                <p className="text-xs text-red-600 mt-2">{error}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#007ab2] text-white text-sm font-semibold hover:bg-[#005a8e] transition-colors"
            >
              Verify
            </button>

            <div className="text-center pt-4 border-t border-[#ddd]">
              <p className="text-xs text-[#666] mb-2">
                Lost access to your authenticator?
              </p>
              <Link href="/login/2fa/backup" className="text-sm text-[#007ab2] hover:underline font-semibold">
                Use a backup code
              </Link>
            </div>
          </form>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#f9f9f9] border-t border-[#ddd]">
            <Link href="/login" className="text-sm text-[#666] hover:text-[#333]">
              ← Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
