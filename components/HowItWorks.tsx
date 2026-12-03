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
    className="flex min-h-svh w-full max-w-6xl flex-col justify-center pt-24 pb-40"
  >
    <h2
      id="how-it-works-heading"
      className="text-center font-heading text-5xl text-deep-green md:text-6xl"
    >
      How it works
    </h2>

    <ol className="mt-14 grid gap-8 md:grid-cols-3">
      {STEPS.map(({ icon: Icon, title, body }, i) => (
        <li
          key={title}
          className="flex min-h-80 flex-col rounded-3xl border border-sand bg-surface p-10 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-soft-sage text-deep-green">
              <Icon className="size-7" aria-hidden />
            </span>
            <span className="font-heading text-base text-muted-grey">Step {i + 1}</span>
          </div>
          <h3 className="mt-8 font-heading text-3xl text-dark-text">{title}</h3>
          <p className="mt-4 text-lg leading-relaxed text-muted-grey">{body}</p>
        </li>
      ))}
    </ol>
  </section>
);
export default HowItWorks;