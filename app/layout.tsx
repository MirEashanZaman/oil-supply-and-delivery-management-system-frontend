import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import KeepAliveHeartbeat from "@/components/keep-alive";
import PwaInstallPrompt from "@/components/pwa-install-prompt";

export const metadata: Metadata = {
  title: "Oil Supply & Delivery Management System",
  description: "Enterprise petroleum supply, refinery dispatch, and tanker delivery management platform",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "OSDMS",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#0F2747",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <link rel="preload" as="image" href="/Brent%20Crude%20Oil.webp" type="image/webp" fetchPriority="high" />
      </head>
      <body className="min-h-full w-full flex flex-col items-center overflow-x-hidden bg-[#F5F7FA] text-[#111827] px-3 py-3 sm:px-6 sm:py-6">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#0F2747] focus:text-white focus:text-xs focus:font-semibold focus:border focus:border-[#F59E0B]"
        >
          Skip to main content
        </a>
        <KeepAliveHeartbeat />
        <div id="main-content" className="w-full flex flex-col items-center">
          {children}
        </div>
        <PwaInstallPrompt />
      </body>
    </html>
  );
}
