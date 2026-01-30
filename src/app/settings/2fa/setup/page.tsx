"use client";

import { useState } from "react";
import Link from "next/link";
import { QrCode, Shield, Copy, Check } from "lucide-react";

export default function Setup2FAPage() {
  const [copied, setCopied] = useState(false);
  const [verified, setVerified] = useState(false);
  
  // Mock secret key - in production, this would come from the server
  const secretKey = "JBSWY3DPEHPK3PXP";
  
  const handleCopy = () => {
    navigator.clipboard.writeText(secretKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center py-12">
      <div className="w-full max-w-2xl">
        <div className="bg-white border border-[#ddd] shadow-sm">
          {/* Header */}
          <div className="px-6 py-4 bg-[#eee] border-b border-[#ddd]">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-[#007ab2]" />
              <div>
                <h1 className="text-xl font-bold text-[#333]">Two-Factor Authentication</h1>
                <p className="text-sm text-[#666] mt-1">
                  Enhance your account security with 2FA
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 space-y-6">
            {/* Step 1 */}
            <div className="border border-[#ddd] bg-[#f9f9f9] p-4">
              <h3 className="text-sm font-bold text-[#333] mb-3 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#007ab2] text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                Download an Authenticator App
              </h3>
              <p className="text-sm text-[#666] mb-3">
                Install an authenticator app on your mobile device:
              </p>
              <ul className="text-sm text-[#666] space-y-1 ml-4 list-disc">
                <li>Google Authenticator (iOS/Android)</li>
                <li>Microsoft Authenticator (iOS/Android)</li>
                <li>Authy (iOS/Android/Desktop)</li>
              </ul>
            </div>

            {/* Step 2 */}
            <div className="border border-[#ddd] bg-[#f9f9f9] p-4">
              <h3 className="text-sm font-bold text-[#333] mb-3 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#007ab2] text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                Scan QR Code
              </h3>
              <p className="text-sm text-[#666] mb-4">
                Open your authenticator app and scan this QR code:
              </p>
              
              <div className="flex flex-col items-center gap-4">
                {/* QR Code Placeholder */}
                <div className="w-48 h-48 bg-white border-2 border-[#ddd] flex items-center justify-center">
                  <QrCode className="w-32 h-32 text-[#ccc]" />
                </div>
                
                {/* Manual Entry */}
                <div className="w-full">
                  <p className="text-xs text-[#666] mb-2 text-center">
                    Can't scan? Enter this code manually:
                  </p>
                  <div className="flex items-center gap-2 justify-center">
                    <code className="px-3 py-2 bg-white border border-[#ddd] text-sm font-mono text-[#333]">
                      {secretKey}
                    </code>
                    <button
                      onClick={handleCopy}
                      className="px-3 py-2 border border-[#ddd] hover:bg-[#f5f5f5] transition-colors"
                      title="Copy to clipboard"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#666]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="border border-[#ddd] bg-[#f9f9f9] p-4">
              <h3 className="text-sm font-bold text-[#333] mb-3 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#007ab2] text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                Verify Setup
              </h3>
              <p className="text-sm text-[#666] mb-3">
                Enter the 6-digit code from your authenticator app:
              </p>
              
              <form className="space-y-4">
                <div>
                  <input
                    type="text"
                    placeholder="000000"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    className="w-full px-3 py-2 border border-[#ccc] text-center text-2xl font-mono tracking-widest focus:border-[#007ab2] focus:outline-none"
                  />
                </div>
                
                <button
                  type="submit"
                  className="w-full px-4 py-2 bg-[#007ab2] text-white text-sm font-semibold hover:bg-[#005a8e] transition-colors"
                >
                  Verify and Enable 2FA
                </button>
              </form>
            </div>

            {/* Backup Codes */}
            <div className="border border-[#ff9800] bg-[#fff3e0] p-4">
              <h3 className="text-sm font-bold text-[#333] mb-2 flex items-center gap-2">
                ⚠️ Save Your Backup Codes
              </h3>
              <p className="text-xs text-[#666] mb-3">
                Store these codes in a safe place. You can use them to access your account if you lose your device.
              </p>
              <div className="grid grid-cols-2 gap-2 bg-white border border-[#ddd] p-3">
                <code className="text-xs font-mono text-[#333]">1234-5678-9012</code>
                <code className="text-xs font-mono text-[#333]">3456-7890-1234</code>
                <code className="text-xs font-mono text-[#333]">5678-9012-3456</code>
                <code className="text-xs font-mono text-[#333]">7890-1234-5678</code>
              </div>
              <button className="mt-3 text-xs text-[#007ab2] hover:underline font-semibold">
                Download Backup Codes
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#f9f9f9] border-t border-[#ddd] flex justify-between items-center">
            <Link href="/dashboard" className="text-sm text-[#666] hover:text-[#333]">
              ← Back to Dashboard
            </Link>
            <Link href="/settings/security" className="text-sm text-[#007ab2] hover:underline font-semibold">
              Security Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
