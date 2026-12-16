import type { Metadata } from "next";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Providers from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carola - Car Rental Platform",
  description:
    "Explore premium vehicles at unbeatable daily prices and book your next ride seamlessly with Carola.",
  icons: {
    icon: "/assets/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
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
