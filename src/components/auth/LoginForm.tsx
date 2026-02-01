"use client";

import { signIn } from "next-auth/react";
import { useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        setLoading(false);
      } else {
        // Successful login, check if 2FA is required
        const { getSession } = await import("next-auth/react");
        const session = await getSession();
        
        if (session?.user?.requires2FA) {
          router.push(`/login/2fa?callbackUrl=${encodeURIComponent(callbackUrl)}`);
        } else {
          router.push(callbackUrl);
          router.refresh();
        }
      }
    } catch {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center relative overflow-hidden font-sans"
       style={{ backgroundImage: "url('/hero-science.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
      
      <div className="w-full max-w-md relative z-10 px-6">
        <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter drop-shadow-lg mb-4">
              Sign In
            </h1>
            <p className="text-blue-100 text-lg font-medium">
              Access the editorial system
            </p>
        </div>

        <div className="bg-white p-8 shadow-2xl rounded-2xl border border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-6">
             {error && (
                <div className="px-4 py-3 bg-red-50/80 border border-red-200 text-red-700 text-sm rounded-lg backdrop-blur-sm">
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
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                placeholder="name@example.com"
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                  <label htmlFor="password" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-[11px] font-bold text-[#007ab2] hover:underline uppercase tracking-wide">
                    Forgot Password?
                  </Link>
              </div>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 border-slate-300 rounded text-[#007ab2] focus:ring-[#007ab2]"
              />
              <label htmlFor="remember" className="text-sm font-medium text-slate-600">
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3.5 bg-[#007ab2] text-white text-sm font-bold uppercase tracking-wider rounded-lg shadow-lg hover:bg-[#005a8e] hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200/60 text-center">
            <p className="text-sm text-slate-600 font-medium">
                Don't have an account?{" "}
                <Link href="/register" className="text-[#007ab2] font-bold hover:underline">
                    Register Now
                </Link>
            </p>
          </div>
        </div>
        
        <div className="mt-8 text-center">
            <Link href="/" className="text-white/80 hover:text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                ← Back to Homepage
            </Link>
        </div>
      </div>
    </div>
  );
}
