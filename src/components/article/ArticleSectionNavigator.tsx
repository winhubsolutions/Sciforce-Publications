"use client";

import { useEffect, useState, useMemo } from "react";
import clsx from "clsx";
import { Menu, X } from "lucide-react";

interface Section {
  id: string;
  label: string;
}

export default function ArticleSectionNavigator({
  hasAbstract,
  hasKeywords,
  hasReferences,
}: {
  hasAbstract: boolean;
  hasKeywords: boolean;
  hasReferences: boolean;
}) {
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const sections: Section[] = useMemo(() => [
    { id: "authors", label: "Authors" },
    ...(hasAbstract ? [{ id: "abstract", label: "Abstract" }] : []),
    ...(hasKeywords ? [{ id: "keywords", label: "Keywords" }] : []),
    ...(hasReferences ? [{ id: "references", label: "References" }] : []),
  ], [hasAbstract, hasKeywords, hasReferences]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150;

      let current = "";
      for (let i = sections.length - 1; i >= 0; i--) {
          const section = sections[i];
          const element = document.getElementById(section.id);
          if (element && scrollPosition >= element.offsetTop) {
              current = section.id;
              break;
          }
      }

      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if(el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({ top: y, behavior: 'smooth' });
        setMobileDrawerOpen(false);
    }
  };

  if (sections.length === 0) return null;

  return (
    <>
      {/* Desktop Sticky Navigation */}
      <nav className="hidden lg:block sticky top-24 self-start mb-8 p-4">
          <h3 className="text-xs font-bold text-[#999] uppercase tracking-widest mb-4">
              Jump To
          </h3>
          <ul className="space-y-3 border-l-2 border-slate-100">
              {sections.map((section) => (
                  <li key={section.id} className="-ml-[2px]">
                      <button
                          onClick={() => scrollToSection(section.id)}
                          className={clsx(
                              "text-sm pl-4 text-left block transition-all duration-200 border-l-2",
                              activeSection === section.id 
                                  ? "border-[#007ab2] text-[#007ab2] font-semibold" 
                                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                          )}
                      >
                          {section.label}
                      </button>
                  </li>
              ))}
          </ul>
      </nav>

      {/* Mobile Floating Button */}
      <button
        onClick={() => setMobileDrawerOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#007ab2] text-white shadow-lg flex items-center justify-center hover:bg-[#005a8e] transition-colors touch-manipulation"
        aria-label="Jump to section"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          
          {/* Drawer */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 max-h-[70vh] overflow-y-auto animate-slide-up">
            <div className="p-6">
              {/* Handle Bar */}
              <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mb-6" />
              
              {/* Close Button */}
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-600 hover:text-slate-900 touch-manipulation"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">
                Jump To Section
              </h3>

              <ul className="space-y-2">
                {sections.map((section) => (
                  <li key={section.id}>
                    <button
                      onClick={() => scrollToSection(section.id)}
                      className={clsx(
                        "w-full text-left px-4 py-3 rounded-lg transition-colors touch-manipulation",
                        activeSection === section.id
                          ? "bg-[#007ab2] text-white font-semibold"
                          : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                      )}
                    >
                      {section.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
