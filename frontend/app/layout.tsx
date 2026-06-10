import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Sora } from "next/font/google";

import { Providers } from "@/components/providers";

import "./globals.css";

const fontSans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const fontDisplay = Sora({ subsets: ["latin"], variable: "--font-display" });
const fontMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "SkillBridge — Bridge Skills to Real Opportunities",
  description:
    "AI-powered student career ecosystem. Analyze your skills, generate roadmaps, find micro-jobs, build portfolios — all in one immersive workspace.",
  metadataBase: new URL("https://skillbridge.app"),
  openGraph: {
    title: "SkillBridge — AI-Powered Student Career Ecosystem",
    description:
      "Bridge skills to real opportunities. AI skill analysis, career roadmaps, micro-jobs, portfolio builder.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SkillBridge",
    description: "AI-Powered Student Career Ecosystem",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
