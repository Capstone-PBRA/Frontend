import Link from "next/link";

// Overview is being developed by another group member.
export default function OverviewPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-24">
      <p className="text-sm uppercase tracking-widest text-[#74745c]">Frontend integration placeholder</p>
      <h1 className="mt-5 max-w-xl font-serif text-5xl">How close is your house to net zero?</h1>
      <p className="mt-4 text-sm text-[#756e62]">The team&apos;s Overview page can replace this placeholder during integration.</p>
      <Link href="/inputs" className="mt-8 inline-block rounded-md bg-[#4b5136] px-5 py-3 text-sm font-semibold text-white">Start an estimate →</Link>
    </main>
  );
}
