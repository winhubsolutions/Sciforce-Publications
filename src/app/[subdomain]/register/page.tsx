"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const params = useParams();
  const subdomain = params?.subdomain as string;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    affiliation: "",
    country: "",
    password: "",
    confirmPassword: "",
    roles: ["READER"] as string[] // Default to Reader
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (role: string, checked: boolean) => {
    setFormData(prev => {
      const currentRoles = prev.roles;
      if (checked) {
        return { ...prev, roles: [...currentRoles, role] };
      } else {
        return { ...prev, roles: currentRoles.filter(r => r !== role) };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.roles.length === 0) {
        setError("Please select at least one role (e.g., Reader)");
        return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
           firstName: formData.firstName,
           lastName: formData.lastName,
           email: formData.email,
           affiliation: formData.affiliation,
           country: formData.country,
           password: formData.password,
           roles: formData.roles,
           subdomain: subdomain
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Success
      router.push("/login?registered=true");
      
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setError((err as any).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans"
       style={{ backgroundImage: "url('/hero-science.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />

      <div className="w-full max-w-3xl relative z-10">
        <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter drop-shadow-lg mb-4">
              Register
            </h1>
            <p className="text-blue-100 text-lg font-medium">
              Join our community of researchers and authors
            </p>
        </div>

        <div className="bg-white p-8 md:p-10 shadow-2xl rounded-2xl border border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="px-4 py-3 bg-red-50/80 border border-red-200 text-red-700 text-sm rounded-lg backdrop-blur-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="firstName" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                    placeholder="John"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="lastName" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                    placeholder="Doe"
                    required
                  />
                </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                placeholder="john.doe@university.edu"
                required
              />
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="affiliation" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Affiliation
                  </label>
                  <input
                    type="text"
                    id="affiliation"
                    name="affiliation"
                    value={formData.affiliation}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                    placeholder="University or Institution"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="country" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Country
                  </label>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 font-medium hover:bg-white"
                  >
                    <option value="">Select a country</option>
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="CA">Canada</option>
                    <option value="AU">Australia</option>
                    <option value="DE">Germany</option>
                    <option value="FR">France</option>
                    <option value="IN">India</option>
                  </select>
                </div>
             </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                  <label htmlFor="password" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                    required
                    minLength={8}
                    placeholder="••••••••"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#007ab2]/20 focus:border-[#007ab2] transition-all outline-none text-slate-800 placeholder:text-slate-400 font-medium hover:bg-white"
                    required
                    minLength={8}
                    placeholder="••••••••"
                  />
                </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-widest pl-1 block">
                Roles (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-4">
                {["READER", "AUTHOR", "REVIEWER"].map((role) => (
                  <label key={role} className="flex items-center gap-2 cursor-pointer group">
                     <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.roles.includes(role) ? 'bg-[#007ab2] border-[#007ab2]' : 'bg-white border-slate-300 group-hover:border-[#007ab2]'}`}>
                        {formData.roles.includes(role) && (
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        )}
                     </div>
                     <input
                        type="checkbox"
                        value={role}
                        checked={formData.roles.includes(role)}
                        onChange={(e) => handleRoleChange(role, e.target.checked)}
                        className="hidden"
                     />
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-[#007ab2] transition-colors capitalize">
                      {role.toLowerCase()}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2">
                <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-3.5 bg-[#007ab2] text-white text-sm font-bold uppercase tracking-wider rounded-lg shadow-lg hover:bg-[#005a8e] hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? "Registering..." : "Create Account"}
                </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200/60 text-center">
            <p className="text-sm text-slate-600 font-medium">
              Already have an account?{" "}
              <Link href="/login" className="text-[#007ab2] font-bold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center pb-8">
            <Link href="/" className="text-white/80 hover:text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                ← Back to Homepage
            </Link>
        </div>
      </div>
    </div>
  );
}
