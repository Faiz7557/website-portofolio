import type { Metadata } from "next";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/400-italic.css";
import "@fontsource/newsreader/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://faiziqbal.vercel.app"),
  title: {
    default: "Faiz Iqbal Itishom — AI & Data Systems Engineer Portfolio",
    template: "%s — Faiz Iqbal Itishom",
  },
  description:
    "Portfolio of Faiz Iqbal Itishom — AI & Data Systems Engineer (Applied ML, GeoAI, Interactive Analytics). AI Intern at PT SPIL, AirNav Indonesia PKL alumnus, Director of R&D at IRIS Unair, 20 data competition podiums (8× 1st place).",
  openGraph: {
    title: "Faiz Iqbal Itishom — AI & Data Systems Engineer",
    description:
      "Applied ML, GeoAI spatial analytics, Deep RL thesis work, and interactive decision systems — 20 external podiums (8× 1st place).",
    url: "https://faiziqbal.vercel.app",
    siteName: "Faiz Iqbal Itishom",
    locale: "en_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Faiz Iqbal Itishom — AI & Data Systems Engineer",
    description:
      "Applied ML, GeoAI spatial analytics, Deep RL thesis work, and interactive decision systems.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`,
          }}
        />
      </head>
      <body className="font-sans antialiased bg-page text-ink min-h-screen flex flex-col">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1 w-full min-w-0 pt-16">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
