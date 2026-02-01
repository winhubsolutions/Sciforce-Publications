"use client";

import { useState, useRef, useEffect } from "react";
import { MoreHorizontal, UserEdit, LogIn, Trash2, ShieldAlert, Loader2 } from "lucide-react";
import { removeUser } from "@/app/actions/site-admin-actions";

interface UserActionsProps {
  userId: string;
  userName: string;
}

export default function UserActions({ userId, userName }: UserActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRemove = async () => {
     if (confirm(`Are you sure you want to remove ${userName}? This action cannot be undone.`)) {
        setRemoving(true);
        try {
           const res = await removeUser(userId);
           if (res.success) {
              alert("User removed successfully.");
           } else {
              alert(res.error || "Failed to remove user.");
           }
        } catch {
           alert("An error occurred while removing the user.");
        } finally {
           setRemoving(false);
           setIsOpen(false);
        }
     }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        disabled={removing}
        className={`p-2 rounded-md transition-all ${
          isOpen ? 'bg-[#007ab2] text-white shadow-md scale-105' : 'text-slate-400 hover:text-[#007ab2] hover:bg-[#007ab2]/5'
        } ${removing ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {removing ? <Loader2 className="w-5 h-5 animate-spin" /> : <MoreHorizontal className="w-5 h-5" />}
      </button>

      {isOpen && !removing && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 shadow-xl rounded-md z-50 overflow-hidden py-1 animate-in fade-in zoom-in duration-150 origin-top-right">
          <div className="px-3 py-2 border-b border-slate-50 bg-slate-50/50">
             <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">User Actions</p>
             <p className="text-[11px] font-bold text-slate-900 mt-1 truncate">{userName}</p>
          </div>

          <button 
            className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-[#007ab2] hover:text-white transition-colors group"
            onClick={() => {
              // Navigation or Modal would go here
              console.log("Edit user", userId);
              setIsOpen(false);
            }}
          >
            <ShieldAlert className="w-4 h-4 text-slate-400 group-hover:text-white/80 transition-colors" />
            Edit Profile
          </button>

          <button 
            className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-[#007ab2] hover:text-white transition-colors group"
            onClick={() => {
              // Switch identity logic would go here
              alert("Switch identity feature coming soon.");
              setIsOpen(false);
            }}
          >
            <LogIn className="w-4 h-4 text-slate-400 group-hover:text-white/80 transition-colors" />
            Log In As...
          </button>

          <div className="border-t border-slate-100 my-1"></div>

          <button 
            className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500 hover:text-white transition-colors group"
            onClick={handleRemove}
          >
            <Trash2 className="w-4 h-4 text-red-400 group-hover:text-white transition-colors" />
            Remove User
          </button>
        </div>
      )}
    </div>
  );
}
