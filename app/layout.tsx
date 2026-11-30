import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: "Net Zero House Energy Estimator",
  description: "Frontend prototype for a residential energy estimator",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f6f1e9] text-[#28251d]">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
