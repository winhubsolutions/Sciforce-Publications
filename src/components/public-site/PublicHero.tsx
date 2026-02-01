import Link from "next/link";
import Image from "next/image";

interface PublicHeroProps {
  title: string;
  description: string;
  show: boolean;
  primaryColor?: string;
  heroBackgroundUrl?: string | null;
}

export default function PublicHero({ 
  title, 
  description, 
  show,
  primaryColor = "#007ab2",
  heroBackgroundUrl
}: PublicHeroProps) {
  if (!show) return null;

  return (
    <header className="bg-slate-900 border-b border-slate-200 relative overflow-hidden text-white min-h-[400px] flex items-center">
        {/* Background Image with Overlay */}
        {heroBackgroundUrl ? (
          <>
            <div className="absolute inset-0">
               <Image 
                  src={heroBackgroundUrl}
                  alt="Hero Background"
                  fill
                  className="object-cover transition-transform duration-1000"
                  priority
               />
            </div>
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-white"></div>
            <div className="absolute inset-0 bg-slate-50 opacity-50"></div>
            <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-slate-100 to-transparent"></div>
          </>
        )}
        
        <div className="max-w-7xl mx-auto px-6 py-20 relative z-10 w-full">
           <div className="max-w-3xl">
              <h1 className={`text-4xl md:text-5xl font-serif font-bold leading-tight mb-6 ${heroBackgroundUrl ? 'text-white' : 'text-slate-900'}`}>
                 {title}
              </h1>
              <p className={`text-lg leading-relaxed mb-8 max-w-2xl ${heroBackgroundUrl ? 'text-slate-100' : 'text-slate-600'}`}>
                 {description}
              </p>
              <div className="flex items-center gap-4">
                 <a 
                    href="#content" 
                    className="px-6 py-3 text-white font-bold rounded-sm hover:opacity-90 transition-opacity shadow-sm"
                    style={{ backgroundColor: primaryColor }}
                 >
                    Browse Content
                 </a>
                 <Link 
                   href="/about" 
                   className={`px-6 py-3 border font-bold rounded-sm transition-colors ${
                     heroBackgroundUrl 
                       ? 'bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md' 
                       : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                   }`}
                 >
                    Learn More
                 </Link>
              </div>
           </div>
        </div>
    </header>
  );
}
