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
//   primaryColor = "#007ab2",
  heroBackgroundUrl
}: PublicHeroProps) {
  if (!show) return null;

  return (
    <header className="bg-slate-900 border-b border-slate-200 relative overflow-hidden text-white min-h-[400px] flex items-center">
        {/* Background Image with Overlay */}
        {/* Background Image with Overlay */}
        {heroBackgroundUrl || "/hero-network-light.png" ? (
          <>
            <div className="absolute inset-0">
               <Image 
                  src={heroBackgroundUrl || "/hero-network-light.png"}
                  alt="Hero Background"
                  fill
                  className="object-cover transition-transform duration-1000"
                  priority
               />
            </div>
            {/* Only show dark overlay for custom images (presumed dark) or if not the light default */}
            {heroBackgroundUrl && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
            )}
             {/* Subtle white overly for the light default to ensure text pop if needed, or nothing */}
            {!heroBackgroundUrl && (
                 <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px]"></div>
            )}
          </>
        ) : (
          <>
             {/* Fallback gradients if image fails to load/exist - unreachable with default string but safe to keep structure */}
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
              <p className={`text-lg leading-relaxed mb-8 max-w-2xl ${heroBackgroundUrl ? 'text-slate-100' : 'text-slate-700'}`}>
                 {description}
              </p>


           </div>
        </div>
    </header>
  );
}
