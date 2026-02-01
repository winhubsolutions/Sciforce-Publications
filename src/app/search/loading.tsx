"use client";

export default function SearchLoading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top Progress Bar Placeholder */}
      <div className="h-1 w-full bg-slate-100 overflow-hidden relative">
        <div className="h-full bg-blue-600 animate-infinite-scroll absolute top-0 left-0" />
      </div>

      <div className="relative py-12 px-6 border-b border-slate-300 bg-slate-50/50">
        <div className="max-w-7xl mx-auto w-full">
          <div className="h-3 w-16 bg-slate-200 rounded mb-4 animate-pulse" />
          <div className="h-10 w-48 bg-slate-200 rounded mb-8 animate-pulse" />
          
          <div className="max-w-5xl h-14 bg-white border border-slate-300 shadow-sm" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-12">
          {/* Sidebar Skeletons */}
          <aside className="space-y-10">
            <div className="space-y-4">
              <div className="h-8 w-full bg-slate-100 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-slate-50 rounded animate-pulse" />
            </div>
            <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-10 w-full bg-slate-50 rounded animate-pulse" />
                ))}
            </div>
          </aside>

          {/* Results Skeletons */}
          <main className="space-y-8">
            <div className="flex justify-between border-b border-slate-100 pb-4">
                <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
                <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
            </div>
            
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-slate-100 p-8 shadow-sm space-y-6">
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="flex-1 space-y-4">
                    <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
                    <div className="h-8 w-3/4 bg-slate-100 rounded animate-pulse" />
                    <div className="h-4 w-1/2 bg-slate-100 rounded animate-pulse" />
                  </div>
                  <div className="lg:w-64 space-y-3">
                    <div className="h-10 w-full bg-slate-50 rounded animate-pulse" />
                    <div className="h-10 w-full bg-slate-50 rounded animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </main>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes infinite-scroll {
          0% { transform: translateX(-100%); width: 30%; }
          100% { transform: translateX(400%); width: 30%; }
        }
        .animate-infinite-scroll {
          animation: infinite-scroll 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
