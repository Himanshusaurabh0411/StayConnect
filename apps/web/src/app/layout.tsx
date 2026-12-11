import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ToastProvider } from "@/components/ui/toast-provider";
import { ShortlistProvider } from "@/context/shortlist-context";
import { ShortlistDrawer } from "@/components/property/shortlist-drawer";
import { GlobalBookingModal } from "@/components/property/global-booking-modal";
import { AISearchAgentModal } from "@/components/ai/ai-search-agent-modal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "StayConnect | Student Housing & Verified Roommates in India",
  description:
    "Search verified PGs, hostels, shared flats, and roommates across India directly from owners with zero brokerage.",
  keywords: [
    "PG in Bangalore",
    "Hostels in Mumbai",
    "Flats for rent Delhi",
    "Roommates India",
    "Zero Brokerage PG",
    "Coliving Spaces",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-transparent text-[#202520]">
        <ToastProvider>
          <ShortlistProvider>
            <Suspense fallback={<div className="h-16 w-full bg-white border-b border-[#E5E7EB]" />}>
              <Header />
            </Suspense>
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <Suspense fallback={<div className="h-64 w-full bg-[#103C2E]" />}>
              <Footer />
            </Suspense>
            <Suspense fallback={null}>
              <MobileNav />
            </Suspense>
            <ShortlistDrawer />
            <GlobalBookingModal />
            <AISearchAgentModal />
          </ShortlistProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
