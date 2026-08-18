import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const font = Outfit({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Project Tracker",
  description: "Internal project tracker for robotics and technical support",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${font.className} antialiased bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 min-h-screen`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
