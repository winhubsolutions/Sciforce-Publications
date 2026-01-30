"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getMergedNavigation, NavItem } from "@/lib/navigation";
import { ChevronDown } from "lucide-react";

interface NavbarProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  customItems: any[];
}

export default function Navbar({ customItems }: NavbarProps) {
  const pathname = usePathname();
  const mergedItems = getMergedNavigation(customItems);
  
  // Only show PRIMARY items at the root level in the main navbar
  const primaryItems = mergedItems.filter(item => item.type === 'PRIMARY');

  const renderNavItem = (item: NavItem) => {
    const hasChildren = item.children && item.children.length > 0;
    const isActive = pathname === item.url || (item.url !== '/' && pathname.startsWith(item.url));

    return (
      <li key={item.id} className="relative group">
        <div className="flex items-center">
          <Link 
            href={item.url}
            className={`block py-3 border-b-2 transition-all flex items-center gap-1 ${
              isActive 
                ? "border-[#007ab2] text-[#007ab2]" 
                : "border-transparent hover:border-[#999] text-[#666] hover:text-[#333]"
            }`}
          >
            {item.label}
            {hasChildren && <ChevronDown className="w-3 h-3 opacity-50" />}
          </Link>
        </div>

        {hasChildren && (
          <ul className="absolute left-0 top-full bg-white border border-[#ddd] shadow-lg min-w-[200px] z-[100] hidden group-hover:block animate-in fade-in slide-in-from-top-1 duration-200">
            {item.children!.map(child => (
              <li key={child.id} className="border-b border-slate-100 last:border-0">
                <Link 
                  href={child.url}
                  className="block px-4 py-2 text-xs font-semibold text-[#666] hover:text-[#007ab2] hover:bg-slate-50 transition-colors"
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <nav className="bg-[#f5f5f5] border-b border-[#ddd] relative z-40">
      <div className="max-w-[1200px] mx-auto px-4">
        <ul className="flex gap-6 text-sm font-semibold">
          {primaryItems.map(item => renderNavItem(item))}
        </ul>
      </div>
    </nav>
  );
}
