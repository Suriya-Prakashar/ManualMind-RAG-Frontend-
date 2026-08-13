import type { Metadata } from "next";
import { Archivo_Narrow, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const condensed = Archivo_Narrow({
  variable: "--font-condensed",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const bodySans = Inter({
  variable: "--font-body-sans",
  subsets: ["latin"],
});

const monoTech = IBM_Plex_Mono({
  variable: "--font-mono-tech",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "ManualMind — Ask the manual",
  description:
    "A RAG-powered assistant that answers questions from your technical repair manuals, with page-level citations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${condensed.variable} ${bodySans.variable} ${monoTech.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
