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
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#ddd] shadow-sm">
          {/* Header */}
          <div className="px-6 py-4 bg-[#eee] border-b border-[#ddd]">
            <h1 className="text-xl font-bold text-[#333]">Sign In</h1>
            <p className="text-sm text-[#666] mt-1">
              Sign in to access the editorial system
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-6 mt-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#333] mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#333] mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                required
                disabled={loading}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 border-[#ccc]"
              />
              <label htmlFor="remember" className="text-sm text-[#666]">
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-[#007ab2] text-white text-sm font-semibold hover:bg-[#005a8e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Footer Links */}
          <div className="px-6 py-4 bg-[#f9f9f9] border-t border-[#ddd] text-sm">
            <div className="space-y-2">
              <Link href="/register" className="block text-[#007ab2] hover:underline">
                Register for an account
              </Link>
              <Link href="/forgot-password" className="block text-[#007ab2] hover:underline">
                Forgot your password?
              </Link>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-[#007ab2] hover:underline">
            ← Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
