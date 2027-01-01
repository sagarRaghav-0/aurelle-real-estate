import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import type { CSSProperties } from "react";

import SmoothScroll from "@/components/animations/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import { siteConfig } from "@/config/site";
import { origin, publicSite } from "@/config/seo";
import { theme } from "@/config/theme";
import "lenis/dist/lenis.css";
import "./appearance.css";
import "./globals.css";
import "@/components/animations/textMotion.css";
import "./finishing.css";
import Arrival from "@/components/ui/Arrival";
import Pointer from "@/components/ui/Pointer";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: siteConfig.name,
  applicationName: siteConfig.name,
  robots: publicSite
    ? { index: true, follow: true, googleBot: { "max-image-preview": "large" } }
    : { index: false, follow: false },
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${cormorant.variable} ${outfit.variable}`}
      style={theme as CSSProperties}
    >
      <body className="antialiased">
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
          {siteConfig.features.enableSmoothScroll && <SmoothScroll />}
          {siteConfig.features.enableIntro && <Arrival />}
          {siteConfig.features.enableCustomCursor && <Pointer />}
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
