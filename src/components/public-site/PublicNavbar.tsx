"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ChevronDown, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import Image from "next/image";

import { MenuItem } from "@/lib/navigation-utils";
import { User } from "@prisma/client";

interface PublicNavbarProps {
  title: string;
  logoUrl?: string | null;
  primaryColor?: string;
  menuItems: MenuItem[];
  user?: User | null;
  dashboardUrl?: string;
}

export default function PublicNavbar({ 
  title, 
  logoUrl, 
  primaryColor = "#007ab2", 
  menuItems = [],
  user,
  dashboardUrl = "/dashboard"
}: PublicNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-50 shadow-sm transition-all">
      <div className="max-w-[1200px] mx-auto px-4 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
           {logoUrl ? (
             <div className="relative h-12 w-32">
                <Image 
                  src={logoUrl} 
                  alt={title} 
                  fill 
                  className="object-contain"
                  priority
                />
             </div>
           ) : (
             <div 
               className="w-10 h-10 rounded-sm flex items-center justify-center text-white font-serif font-bold text-xl shadow-md transition-transform group-hover:scale-105"
               style={{ backgroundColor: primaryColor }}
             >
               {title.charAt(0)}
             </div>
           )}
            <span className="font-bold text-lg text-slate-800 hidden sm:block truncate max-w-[200px] md:max-w-none">{title}</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          {menuItems.map((item: MenuItem, index: number) => (
            <div key={index} className="relative group/nav">
              <Link
                href={item.url || '#'}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap py-4 flex items-center gap-1"
              >
                {item.label}
                {item.children && item.children.length > 0 && (
                   <ChevronDown className="w-3.5 h-3.5 opacity-50 group-hover/nav:opacity-100 transition-opacity" />
                )}
              </Link>
              
              {item.children && item.children.length > 0 && (
                <div className="absolute top-full left-0 w-48 bg-white border border-slate-200 shadow-xl rounded-sm py-2 opacity-0 invisible group-hover/nav:opacity-100 group-hover/nav:visible transition-all duration-200 transform translate-y-2 group-hover/nav:translate-y-0 z-[100]">
                  {item.children.map((child: MenuItem, cIdx: number) => (
                    <Link
                      key={cIdx}
                      href={child.url || '#'}
                      className="block px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#007ab2] font-medium transition-colors"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          {user ? (
             <div className="relative group/user">
                <button className="flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 py-4">
                   <span className="capitalize">{user.fullName?.split(' ')[0] || user.email?.split('@')[0] || 'User'}</span>
                   <ChevronDown className="w-4 h-4 opacity-50" />
                </button>

                {/* Dropdown Menu */}
                <div 
                  className="absolute top-full right-0 w-48 shadow-xl rounded-sm py-0 opacity-0 invisible group-hover/user:opacity-100 group-hover/user:visible transition-all duration-200 transform translate-y-2 group-hover/user:translate-y-0 z-[100] overflow-hidden"
                  style={{ backgroundColor: primaryColor }}
                >
                    <Link
                      href={dashboardUrl}
                      className="flex items-center justify-between px-4 py-3 text-sm text-white hover:bg-white/10 font-bold transition-colors border-b border-white/10"
                    >
                      <span>Dashboard</span>
                      <span className="bg-white/30 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black">1</span>
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      className="block px-4 py-3 text-sm text-white hover:bg-white/10 font-medium transition-colors border-b border-white/10"
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full text-left px-4 py-3 text-sm text-white hover:bg-white/10 font-medium transition-colors"
                    >
                      Logout
                    </button>
                </div>
             </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm font-bold px-4 py-2 rounded-sm text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                style={{ backgroundColor: primaryColor }}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 touch-manipulation"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Drawer */}
          <div className="fixed top-0 right-0 bottom-0 w-72 bg-white shadow-2xl z-50 lg:hidden overflow-y-auto">
            <div className="p-6">
              {/* Close Button */}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-600 hover:text-slate-900 touch-manipulation"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Mobile Navigation Links */}
              <nav className="mt-12 flex flex-col gap-1">
                {menuItems.map((item: MenuItem, index: number) => (
                  <Link
                    key={index}
                    href={item.url || '#'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base font-medium text-slate-700 hover:bg-slate-50 py-3 px-4 rounded-sm transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                
                <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                  {user ? (
                    <div className="space-y-3">
                      <Link
                        href={dashboardUrl}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-center text-sm font-bold px-4 py-3 rounded-sm text-white hover:opacity-90 transition-opacity touch-manipulation"
                        style={{ backgroundColor: primaryColor }}
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="w-full flex items-center justify-center gap-2 text-sm font-bold px-4 py-3 rounded-sm border border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-center text-sm font-medium px-4 py-2.5 border-2 border-slate-300 rounded-sm text-slate-700 hover:bg-slate-50 touch-manipulation"
                      >
                        Login
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-center text-sm font-bold px-4 py-3 rounded-sm text-white hover:opacity-90 transition-opacity touch-manipulation"
                        style={{ backgroundColor: primaryColor }}
                      >
                        Register
                      </Link>
                    </>
                  )}
                </div>
              </nav>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
