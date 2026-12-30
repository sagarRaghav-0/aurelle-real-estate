import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import type { CSSProperties } from "react";

import SmoothScroll from "@/components/animations/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import { siteConfig } from "@/config/site";
import { theme } from "@/config/theme";
import "lenis/dist/lenis.css";
import "./appearance.css";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
  title: `${siteConfig.name} | ${siteConfig.tagline}`,
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${outfit.variable}`}
      style={theme as CSSProperties}
    >
      <body className="antialiased">
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem>
          {siteConfig.features.enableSmoothScroll && <SmoothScroll />}
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
