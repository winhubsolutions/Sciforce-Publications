"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function LogoutLink({ className }: { className?: string }) {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={className || "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-colors w-full"}
    >
      <LogOut className="w-4 h-4" />
      Sign Out
    </button>
  );
}
