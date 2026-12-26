import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#2D2138",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Himang Panchal — 3D Tech Studio & Notebook Portfolio",
  description:
    "Explore Himang Panchal's 3D tech study room and click the notebook on the table to flip through his portfolio page by page.",
  keywords: [
    "Himang Panchal",
    "Frontend Developer",
    "Go Systems",
    "Next.js",
    "Computer Vision",
    "Portfolio",
  ],
  authors: [{ name: "Himang Panchal" }],
  creator: "Himang Panchal",
  openGraph: {
    title: "Himang Panchal — Notebook Portfolio",
    description:
      "Page-by-page portfolio of Himang Panchal: Udayaan Tech, Udyra, Nyay Suraksha (SIH-2026), and Relay.",
    siteName: "Himang Panchal",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/images/hp-logo.png",
    apple: "/images/hp-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[#2D2138] text-[#0F172A] font-inter antialiased">
        {children}
      </body>
    </html>
  );
}
