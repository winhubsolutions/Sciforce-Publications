"use client";

import Link from "next/link";
import { User } from "@prisma/client";
import { useState } from "react";
import { Menu, X } from "lucide-react";

interface MenuItem {
  label: string;
  url: string;
}

interface PublicNavbarProps {
  title: string;
  logoUrl?: string | null;
  primaryColor?: string;
  menuItems?: MenuItem[];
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
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-[1200px] mx-auto px-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo/Title */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            {logoUrl ? (
              <img src={logoUrl} alt={title} className="h-10 w-auto object-contain" />
            ) : (
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: primaryColor }}
              >
                {title.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="font-bold text-lg text-slate-800 hidden sm:block truncate max-w-[200px] md:max-w-none">{title}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                href={item.url}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
            
            {user ? (
              <Link
                href={dashboardUrl}
                className="text-sm font-bold px-4 py-2 rounded-sm text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                style={{ backgroundColor: primaryColor }}
              >
                Dashboard
              </Link>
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
          </nav>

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
          <div className="fixed top-0 right-0 bottom-0 w-72 bg-white shadow-2xl z-50 lg:hidden overflow-y-auto animate-slide-in">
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
                {menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.url}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base font-medium text-slate-700 hover:bg-slate-50 py-3 px-4 rounded-sm transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                
                <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                  {user ? (
                    <Link
                      href={dashboardUrl}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-center text-sm font-bold px-4 py-3 rounded-sm text-white hover:opacity-90 transition-opacity touch-manipulation"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Dashboard
                    </Link>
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

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </header>
  );
}
