import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, Orbitron, Oxanium, Rajdhani } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-title",
  display: "swap",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const oxanium = Oxanium({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ServiceSure: Civil Service Exam Practice",
  description:
    "Interactive Civil Service Exam reviewer with source-cited questions, streak tracking, and 3D multiplayer exam rooms.",
  openGraph: {
    title: "ServiceSure: Civil Service Exam Practice",
    description:
      "Interactive Civil Service Exam reviewer with source-cited questions, streak tracking, and 3D multiplayer exam rooms.",
    type: "website",
    images: ["/img/logo.png"],
  },
  twitter: {
    card: "summary",
    title: "ServiceSure: Civil Service Exam Practice",
    description:
      "Interactive Civil Service Exam reviewer with source-cited questions, streak tracking, and 3D multiplayer exam rooms.",
    images: ["/img/logo.png"],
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
      className={`${orbitron.variable} ${rajdhani.variable} ${inter.variable} ${oxanium.variable}`}
    >
      <body className="min-h-dvh bg-paper text-ink antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
