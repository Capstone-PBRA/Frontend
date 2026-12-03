import { ChevronDown } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import AddressSearch from "@/components/AddressSearch";
import ActionButtons from "@/components/ActionButton";
// import ParcelMap from "@/components/ParcelMap";
import HowItWorks from "@/components/HowItWorks";

export default function Home() {
  return (
    <main className="w-full">
      {/* Full-screen hero: fills the window below the 4rem (64px) header */}
      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col items-center justify-center gap-12 px-6 py-20">
        <HeroSection />
        <AddressSearch />
        <ActionButtons />

        {/* Scroll hint at the bottom of the screen */}
        <a
          href="#how-it-works"
          aria-label="Scroll to How it works"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted-grey transition-colors hover:text-deep-green motion-safe:animate-bounce"
        >
          <ChevronDown className="size-8" />
        </a>
      </section>

      {/* <ParcelMap /> */}

      <div className="mx-auto flex w-full max-w-6xl justify-center px-6">
        <HowItWorks />
      </div>
    </main>
  );
}