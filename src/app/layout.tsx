import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Providers from "@/components/Providers";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('carola-theme');document.documentElement.dataset.carolaTheme=(t==='light'||t==='dark')?t:'dark';}catch(e){document.documentElement.dataset.carolaTheme='dark';}})();`;

export const metadata: Metadata = {
  title: "Carola - Car Rental Platform",
  description:
    "Explore premium vehicles at unbeatable daily prices and book your next ride seamlessly with Carola.",
  icons: {
    icon: "/brand/carola-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <div className="sticky top-0 z-50 backdrop-blur-2xl border-b border-b-red-400">
            <Navbar />
          </div>
          <main className="min-h-[calc(100vh-432px)]">{children}</main>
          <div className="bg-base-200">
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
