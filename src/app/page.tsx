"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthStorageService } from "@/services/auth-storage";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (AuthStorageService.isAuthenticated()) {
      router.replace("/dashboard");
    } else {
      router.replace("/code-review");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-950">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
    </div>
  );
}
