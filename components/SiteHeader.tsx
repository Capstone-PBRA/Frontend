// Displays the website header with navigation links and highlights the link for the page the user is currently viewing

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Overview" },
  { href: "/inputs", label: "Inputs" },
  { href: "/results", label: "Results" },
  { href: "/compare", label: "Compare" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-sand">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-4">
          <span className="font-heading text-lg tracking-[0.25em] text-deep-green">Group 3</span>
          <span aria-hidden className="h-8 w-px bg-sand" />
          <span className="font-heading leading-tight text-dark-text">
            <span className="block text-xs uppercase tracking-wider">Net Zero House</span>
            <span className="block text-sm italic">Energy Estimator</span>
          </span>
        </Link>

        <nav className="flex gap-2">
          {NAV.map(({ href, label }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                  active
                    ? "bg-soft-beige font-medium text-dark-text"
                    : "bg-soft-beige/60 text-muted-grey hover:text-dark-text"
                }`}
              >
                {label}
                {active && (
                  <span className="absolute -bottom-1.5 left-3 right-3 h-0.5 rounded-full bg-forest-green" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}