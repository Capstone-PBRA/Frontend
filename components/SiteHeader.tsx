"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { name: "Overview", href: "/" },
  { name: "Inputs", href: "/inputs" },
  { name: "Results", href: "/results" },
  { name: "Compare", href: "/compare" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[#e1d7c8] bg-[#f6f1e9]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3 text-[#4b5136]">
          <span className="font-serif text-xl font-bold tracking-[0.2em]">SAIT</span>
          <span className="h-7 border-l border-[#d7cbb9]" />
          <span className="text-[10px] leading-tight tracking-wide">
            NET ZERO HOUSE<br /><strong className="text-[11px]">Energy Estimator</strong>
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm sm:gap-8" aria-label="Main navigation">
          {pages.map((page) => (
            <Link
              href={page.href}
              key={page.href}
              className={"border-b-2 pb-1 transition-colors " +
                (pathname === page.href
                  ? "border-[#4b5136] font-semibold text-[#383e2b]"
                  : "border-transparent text-[#756f64] hover:text-[#383e2b]")}
            >
              {page.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
