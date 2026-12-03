// Parcel Map (placeholder image for this sprint)

import Image from "next/image";
import parcelMap from "@/public/images/parcel_map_placeholder.png";

const ParcelMap = () => (
  <figure className="mt-4 w-full max-w-5xl rounded-2xl border border-sand bg-surface p-1 shadow-[0_8px_30px_-12px_rgba(38,61,43,0.25)]">
    <Image
      src={parcelMap}
      alt="Parcel map around Richmond Rd SW, Calgary (placeholder)"
      placeholder="blur"
      preload
      sizes="(min-width: 1024px) 1024px, 100vw"
      className="h-130 w-full rounded-xl object-cover"
    />
  </figure>
);
export default ParcelMap;