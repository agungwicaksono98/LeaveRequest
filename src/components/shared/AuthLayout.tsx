"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthStorageService } from "@/services/auth-storage";
import { Navbar } from "@/components/shared/Navbar";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicPage = pathname === "/login" || pathname === "/code-review";
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsAuthenticated(AuthStorageService.isAuthenticated());
  }, [pathname]);

  const showNavbar = mounted && isAuthenticated && !isPublicPage;

  return (
    <>
      {showNavbar && <Navbar />}
      {isPublicPage ? (
        children
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      )}
    </>
  );
}
