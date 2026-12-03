// How it works Section including 3 steps

import { MapPin, SlidersHorizontal, BarChart3 } from "lucide-react";

const STEPS = [
  {
    icon: MapPin,
    title: "Find your house",
    body: "Search for your address or click your parcel on the map to set the location.",
  },
  {
    icon: SlidersHorizontal,
    title: "Describe it",
    body: "Fill in the required basics. Leave anything else blank and a documented default is used.",
  },
  {
    icon: BarChart3,
    title: "Get your estimate",
    body: "See your annual energy estimate, how far it is from net zero, and compare scenarios.",
  },
];

const HowItWorks = () => (
  <section
    id="how-it-works"
    aria-labelledby="how-it-works-heading"
    className="mt-16 w-full max-w-5xl scroll-mt-8"
  >
    <h2
      id="how-it-works-heading"
      className="text-center font-heading text-4xl text-deep-green"
    >
      How it works
    </h2>

    <ol className="mt-10 grid gap-6 md:grid-cols-3">
      {STEPS.map(({ icon: Icon, title, body }, i) => (
        <li key={title} className="rounded-2xl border border-sand bg-surface p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-soft-sage text-deep-green">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="font-heading text-sm text-muted-grey">Step {i + 1}</span>
          </div>
          <h3 className="mt-4 font-heading text-xl text-dark-text">{title}</h3>
          <p className="mt-2 text-muted-grey">{body}</p>
        </li>
      ))}
    </ol>
  </section>
);
export default HowItWorks;