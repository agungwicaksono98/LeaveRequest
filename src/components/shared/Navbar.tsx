"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/constants";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { Menu, X, LogOut } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const { logout, username, role } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Filter NAV_ITEMS based on role
  const filteredNavItems = NAV_ITEMS.filter((item) => {
    if (item.href === "/employees" && role !== "ADMIN") return false;
    return true;
  });

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-gray-950/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600">
              <span className="text-sm font-bold text-white">EL</span>
            </div>
            <span className="hidden text-lg font-semibold text-white sm:block">
              LeaveMS
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 md:flex">
            {filteredNavItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-violet-500/20 text-violet-300"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* User & Logout */}
          <div className="hidden items-center gap-4 md:flex">
            <div className="flex flex-col items-end">
              <span className="text-sm text-gray-400">
                Hi, <span className="font-medium text-white">{username}</span>
              </span>
              {role && (
                <span className="text-xs font-semibold text-violet-400">
                  {role}
                </span>
              )}
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-red-500/20 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white md:hidden"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="border-t border-white/10 pb-4 pt-2 md:hidden">
            <div className="flex flex-col gap-1">
              {filteredNavItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-violet-500/20 text-violet-300"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="my-2 border-t border-white/10" />
              <div className="px-4 py-1 flex flex-col">
                <span className="text-sm text-gray-500">
                  Logged in as <span className="text-gray-300">{username}</span>
                </span>
                {role && (
                  <span className="text-xs font-semibold text-violet-400 mt-0.5">
                    {role}
                  </span>
                )}
              </div>
              <button
                onClick={logout}
                className="mt-2 flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-red-400 transition-all duration-200 hover:bg-red-500/20"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
