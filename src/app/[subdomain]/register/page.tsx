import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center py-12">
      <div className="w-full max-w-2xl">
        <div className="bg-white border border-[#ddd] shadow-sm">
          {/* Header */}
          <div className="px-6 py-4 bg-[#eee] border-b border-[#ddd]">
            <h1 className="text-xl font-bold text-[#333]">Register</h1>
            <p className="text-sm text-[#666] mt-1">
              Create an account to submit articles and participate in the review process
            </p>
          </div>

          {/* Form */}
          <form className="px-6 py-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-semibold text-[#333] mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="lastName" className="block text-sm font-semibold text-[#333] mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#333] mb-1">
                Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="affiliation" className="block text-sm font-semibold text-[#333] mb-1">
                Affiliation
              </label>
              <input
                type="text"
                id="affiliation"
                name="affiliation"
                placeholder="University or Institution"
                className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="country" className="block text-sm font-semibold text-[#333] mb-1">
                Country
              </label>
              <select
                id="country"
                name="country"
                className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-[#333] mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#333] mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  className="w-full px-3 py-2 border border-[#ccc] text-sm focus:border-[#007ab2] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="border-t border-[#ddd] pt-4 mt-6">
              <h3 className="text-sm font-bold text-[#333] mb-3">Register as</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="w-4 h-4 border-[#ccc]" />
                  <span className="text-sm text-[#666]">Author - Able to submit items to the journal</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="w-4 h-4 border-[#ccc]" />
                  <span className="text-sm text-[#666]">Reviewer - Willing to review submissions</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="w-4 h-4 border-[#ccc]" />
                  <span className="text-sm text-[#666]">Reader - Receive email notifications</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2 bg-[#007ab2] text-white text-sm font-semibold hover:bg-[#005a8e] transition-colors mt-6"
            >
              Register
            </button>
          </form>

          {/* Footer Links */}
          <div className="px-6 py-4 bg-[#f9f9f9] border-t border-[#ddd] text-sm">
            <p className="text-[#666]">
              Already have an account?{" "}
              <Link href="/login" className="text-[#007ab2] hover:underline font-semibold">
                Sign in
              </Link>
            </p>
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
