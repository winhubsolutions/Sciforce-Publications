"use client";

import { useState } from "react";
import { Shield, ShieldOff, Check, Copy, AlertTriangle, Loader2 } from "lucide-react";
import { setupTwoFactor, enableTwoFactor, disableTwoFactor } from "@/app/actions/auth-actions";
import Image from "next/image";

interface TwoFactorSettingsProps {
  twoFactorEnabled: boolean;
}

export default function TwoFactorSettings({ twoFactorEnabled: initialEnabled }: TwoFactorSettingsProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [loading, setLoading] = useState(false);
  const [setupData, setSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  const handleSetup = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await setupTwoFactor();
      setSetupData(data);
    } catch {
      setError("Failed to start 2FA setup");
    } finally {
      setLoading(false);
    }
  };

  const handleEnable = async () => {
    if (!setupData) return;
    setLoading(true);
    setError("");
    try {
      const result = await enableTwoFactor(setupData.secret, verificationCode);
      if (result.success) {
        setEnabled(true);
        setBackupCodes(result.backupCodes || []);
        setSetupData(null);
        setVerificationCode("");
      } else {
        setError(result.error || "Invalid code");
      }
    } catch {
      setError("Failed to enable 2FA");
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async () => {
    const code = prompt("Please enter a 2FA code to disable Two-Factor Authentication:");
    if (!code) return;

    setLoading(true);
    setError("");
    try {
      const result = await disableTwoFactor(code);
      if (result.success) {
        setEnabled(false);
        setBackupCodes(null);
      } else {
        setError(result.error || "Invalid code");
      }
    } catch {
      setError("Failed to disable 2FA");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ojs-box bg-white overflow-hidden shadow-sm max-w-2xl mt-8">
      <div className="ojs-box-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#007ab2]" />
          <span>TWO-FACTOR AUTHENTICATION</span>
        </div>
        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {enabled ? 'ENABLED' : 'DISABLED'}
        </span>
      </div>

      <div className="p-8 space-y-6">
        {!enabled && !setupData && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Add an extra layer of security to your account. When enabled, you&apos;ll need to provide a verification code from your authenticator app during login.
            </p>
            <button
              onClick={handleSetup}
              disabled={loading}
              className="ojs-btn ojs-btn-primary flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              Setup Two-Factor Authentication
            </button>
          </div>
        )}

        {!enabled && setupData && (
          <div className="space-y-6">
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg flex gap-4">
              <div className="bg-white p-2 rounded border border-blue-200">
                <Image src={setupData.qrCodeUrl} alt="2FA QR Code" width={150} height={150} />
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-blue-900">Scan QR Code</h4>
                <p className="text-xs text-blue-700 leading-relaxed">
                  1. Open your authenticator app (Google Authenticator, Authy, etc.)<br />
                  2. Scan the QR code or enter the secret key manually:<br />
                  <code className="bg-white px-1 py-0.5 border border-blue-200 rounded font-mono text-[10px] block mt-1">{setupData.secret}</code>
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Verify Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="000000"
                  className="ojs-input font-mono text-center tracking-widest"
                  maxLength={6}
                />
                <button
                  onClick={handleEnable}
                  disabled={loading || verificationCode.length !== 6}
                  className="ojs-btn ojs-btn-primary whitespace-nowrap"
                >
                  Verify and Enable
                </button>
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
            </div>
            
            <button 
              onClick={() => setSetupData(null)}
              className="text-xs text-slate-500 hover:text-slate-700 underline"
            >
              Cancel setup
            </button>
          </div>
        )}

        {enabled && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-100 rounded-lg text-green-800">
              <Check className="w-5 h-5" />
              <div className="text-sm">
                Two-factor authentication is active. Your account is more secure.
              </div>
            </div>

            {backupCodes && (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg space-y-3">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  Save your backup codes
                </div>
                <p className="text-xs text-amber-700">
                  If you lose access to your authenticator app, you can use these one-time codes to log in. Store them safely!
                </p>
                <div className="grid grid-cols-2 gap-2 text-center">
                  {backupCodes.map((code, i) => (
                    <div key={i} className="bg-white border border-amber-200 p-2 font-mono text-xs rounded select-all">
                      {code}
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => {
                    const blob = new Blob([backupCodes.join('\n')], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'sciforce-backup-codes.txt';
                    a.click();
                  }}
                  className="text-xs font-bold text-amber-800 flex items-center gap-1 hover:underline"
                >
                  <Copy className="w-3 h-3" />
                  Download backup codes
                </button>
              </div>
            )}

            <button
              onClick={handleDisable}
              disabled={loading}
              className="ojs-btn border border-red-200 text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldOff className="w-4 h-4" />}
              Disable Two-Factor Authentication
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
