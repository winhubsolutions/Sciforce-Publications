"use client";

import { useState, useRef, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";

interface UserMenuProps {
  primaryColor?: string;
  dashboardUrl?: string;
}

export default function UserMenu({ primaryColor = "#007ab2", dashboardUrl = "/dashboard" }: UserMenuProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    signOut({ callbackUrl: "/login" });
  };

  const displayName = session?.user?.name || session?.user?.email?.split('@')[0] || "User";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 cursor-pointer text-[#333] hover:text-[#007ab2] transition-colors py-1 px-2 group"
      >
        <span className="text-sm font-medium">{displayName}</span>
        <ChevronDown className={`w-4 h-4 text-[#666] group-hover:text-[#007ab2] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-1 w-[200px] shadow-xl rounded-md z-50 overflow-hidden border border-black/5"
          style={{ backgroundColor: primaryColor }}
        >
          <Link 
            href={dashboardUrl} 
            className="flex items-center justify-between px-4 py-3 text-sm font-bold text-white hover:bg-black/10 transition-colors border-b border-white/10"
            onClick={() => setIsOpen(false)}
          >
            Dashboard
            <span className="flex items-center justify-center w-5 h-5 bg-white/20 text-white text-[10px] font-bold rounded-full">
              1
            </span>
          </Link>
          
          <Link 
            href="/dashboard/profile" 
            className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white hover:bg-black/10 transition-colors border-b border-white/10"
            onClick={() => setIsOpen(false)}
          >
            View Profile
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full text-left px-4 py-3 text-sm font-semibold text-white hover:bg-black/10 transition-colors"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
