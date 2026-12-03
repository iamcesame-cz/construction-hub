import type { Metadata } from "next";
import { Mulish } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

const mulish = Mulish({ subsets: ["latin"], variable: "--font-mulish" });

export const metadata: Metadata = {
  title: "Construction Hub",
  description: "Construction Project Management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mulish.variable} antialiased`}>
      <body className="min-h-full bg-[#ffffff]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}