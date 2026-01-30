import Link from "next/link";

interface PublicHeroProps {
  title: string;
  description: string;
  show: boolean;
  primaryColor?: string;
}

export default function PublicHero({ 
  title, 
  description, 
  show,
  primaryColor = "#007ab2"
}: PublicHeroProps) {
  if (!show) return null;

  return (
    <header className="bg-white border-b border-slate-200 relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-50 opacity-50"></div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-slate-100 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-6 py-20 relative z-10">
           <div className="max-w-3xl">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight mb-6">
                 {title}
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-2xl">
                 {description}
              </p>
              <div className="flex items-center gap-4">
                 <a 
                    href="#content" 
                    className="px-6 py-3 text-white font-bold rounded-sm hover:opacity-90 transition-opacity shadow-sm"
                    style={{ backgroundColor: '#1a2b3c' }}
                 >
                    Browse Content
                 </a>
                 <Link href="/about" className="px-6 py-3 bg-white border border-slate-300 text-slate-700 font-bold rounded-sm hover:bg-slate-50 transition-colors">
                    Learn More
                 </Link>
              </div>
           </div>
        </div>
    </header>
  );
}
