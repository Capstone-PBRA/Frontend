import HeroSection from "@/components/HeroSection";
import AddressSearch from "@/components/AddressSearch";
import ActionButtons from "@/components/ActionButton";
import ParcelMap from "@/components/ParcelMap";
import HowItWorks from "@/components/HowItWorks";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-5 px-6 py-16">
      <HeroSection />
      <AddressSearch />
      <ActionButtons />
      <ParcelMap />
      <HowItWorks />
    </main>
  );
}