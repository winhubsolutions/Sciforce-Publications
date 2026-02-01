"use client";

import { useState, useEffect } from "react";
import { X, Maximize2 } from "lucide-react";
import Image from "next/image";

interface FullscreenImageProps {
  src: string;
  alt: string;
  className?: string;
}

export default function FullscreenImage({ src, alt, className }: FullscreenImageProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isOpen]);

  return (
    <>
      <div className="relative group cursor-zoom-in" onClick={() => setIsOpen(true)}>
        <Image 
          src={src} 
          alt={alt} 
          width={800} 
          height={450} 
          className={className} 
          unoptimized={src.startsWith('http')} 
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <div className="bg-white/80 p-2 rounded-full shadow-lg">
              <Maximize2 className="w-5 h-5 text-slate-700" />
           </div>
        </div>
      </div>

      {isOpen && (
        <div 
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 transition-all animate-in fade-in duration-300"
          onClick={() => setIsOpen(false)}
        >
          <button 
            className="absolute top-6 right-6 text-white hover:text-slate-300 transition-colors p-2"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
            }}
          >
            <X className="w-10 h-10" />
          </button>
          
          <div className="relative w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <Image 
              src={src} 
              alt={alt} 
              fill
              className="object-contain shadow-2xl animate-in zoom-in-95 duration-300"
              unoptimized={src.startsWith('http')}
            />
          </div>
          
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full border border-white/10">
            {alt}
          </div>
        </div>
      )}
    </>
  );
}
