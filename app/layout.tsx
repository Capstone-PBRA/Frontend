import type { Metadata } from "next";
import { Geist, Lora } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Net Zero House Energy Estimator",
  description: "Annual energy estimate for single-detached houses in Calgary.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.variable} ${lora.variable} h-full antialiased motion-safe:scroll-smooth`}>
      <body className="min-h-full flex flex-col bg-warm-ivory font-sans text-dark-text">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}