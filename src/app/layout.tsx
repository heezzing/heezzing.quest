import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import NavbarWrapper from "@/components/layout/NavbarWrapper";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "heezzing.quest",
  description: "Character in progress",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${geistMono.variable} h-full`}>
      <body className="min-h-full bg-[#0f172a] text-[#e5e7eb] antialiased">
        <NavbarWrapper />
        <main className="mx-auto max-w-5xl px-4 pt-28 pb-12 sm:pt-20">
          {children}
        </main>
      </body>
    </html>
  );
}
