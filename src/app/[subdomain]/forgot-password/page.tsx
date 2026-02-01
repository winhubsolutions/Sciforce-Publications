"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // API call would go here
      // const res = await fetch("/api/auth/forgot-password", { ... });
      
      // Simulating API call for now
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSubmitted(true);
    } catch (_err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans"
       style={{ backgroundImage: "url('/hero-science.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />

      <div className="w-full max-w-md relative z-10 px-6">
        <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter drop-shadow-lg mb-4">
              Reset Password
            </h1>
            <p className="text-blue-100 text-lg font-medium">
              Recover access to your account
            </p>
        </div>

        <div className="bg-white p-8 shadow-2xl rounded-2xl border border-slate-200">
            {submitted ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <Mail className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3">Check Your Email</h3>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  We&apos;ve sent password reset instructions to <br/>
                  <strong className="text-slate-900">{email}</strong>
                </p>
                <Link 
                  href="/login"
                  className="inline-flex w-full px-4 py-3.5 bg-slate-800 text-white text-sm font-bold uppercase tracking-wider rounded-lg shadow-lg hover:bg-slate-900 hover:shadow-xl hover:-translate-y-0.5 transition-all justify-center"
                >
                  Return to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50/80 border border-red-200 text-red-700 text-sm rounded-lg backdrop-blur-sm">
                    {error}
                  </div>
                )}
                
                <div className="space-y-2">
                  <label htmlFor="email" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                    placeholder="Enter your email"
                  />
                </div>

                <div className="pt-2">
                    <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-4 py-3.5 bg-[#007ab2] text-white text-sm font-bold uppercase tracking-wider rounded-lg shadow-lg hover:bg-[#005a8e] hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {loading ? "Sending Link..." : "Send Reset Link"}
                    </button>
                </div>
              </form>
            )}

            {!submitted && (
                <div className="mt-8 pt-6 border-t border-slate-200/60 text-center">
                    <Link 
                    href="/login" 
                    className="text-sm font-bold text-slate-600 hover:text-[#007ab2] flex items-center justify-center gap-2 transition-colors uppercase tracking-wide"
                    >
                    <ArrowLeft className="w-4 h-4" /> Back to Login
                    </Link>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
