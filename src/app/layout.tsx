import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { AuthLayout } from "@/components/shared/AuthLayout";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Employee Leave Management System",
  description: "Manage employee records and leave requests efficiently",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.className} min-h-screen bg-gray-950 text-white antialiased`}
        suppressHydrationWarning
      >
        <AuthLayout>{children}</AuthLayout>
      </body>
    </html>
  );
}
