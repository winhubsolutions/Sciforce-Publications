"use client";

import { useState, useRef, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { Users, ChevronDown, User, LogOut, Settings } from "lucide-react";
import Link from "next/link";

export default function UserMenu() {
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
        className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-white transition-colors py-1 px-2 rounded hover:bg-white/5"
      >
        <Users className="w-3.5 h-3.5" />
        <span className="text-[11px] font-bold uppercase tracking-widest">{displayName}</span>
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 bg-[#1a2b3c] border border-white/10 shadow-xl rounded-sm z-50 overflow-hidden py-1">
          <div className="px-3 py-2 border-b border-white/5 bg-[#101c2a]/50">
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-0.5">Signed in as</p>
            <p className="text-xs font-bold text-white truncate">{session?.user?.email}</p>
          </div>
          
          <Link 
            href="/dashboard/profile" 
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-[#007ab2] hover:text-white transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <User className="w-3.5 h-3.5" />
            View Profile
          </Link>
          
          <Link 
            href="/dashboard/editor/settings/users" 
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-[#007ab2] hover:text-white transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <Settings className="w-3.5 h-3.5" />
            Account Settings
          </Link>

          <div className="border-t border-white/5 mt-1">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
