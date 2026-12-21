import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Company Analyzer",
  description: "Analyze companies",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-muted/40 font-sans">
        <Providers>
          <header className="border-b bg-background">
            <div className="mx-auto flex w-full max-w-3xl items-center px-4 py-4">
              <Link
                href="/companies"
                className="flex items-center gap-3 text-lg font-bold tracking-tight"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm text-white shadow-[2px_2px_0_var(--color-brand-dark)]">
                  CA
                </span>
                Company Analyzer
              </Link>
            </div>
          </header>
          <div className="mx-auto w-full max-w-3xl px-4 py-8">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
