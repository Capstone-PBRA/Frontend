// Shows users which part of the house information form they are on.

export const STEPS = ["The Basics", "Building & Envelope", "Systems & HVAC", "Roof & Operating"];

export default function Stepper({ current, onSelect }: { current: number; onSelect: (i: number) => void }) {
  return (
    <ol className="mx-auto flex w-fit items-center gap-4 rounded-full border border-sand px-6 py-3">
      {STEPS.map((label, i) => {
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-4">
            {i > 0 && <span aria-hidden className="h-px w-12 bg-sand" />}
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={active ? "step" : undefined}
              className="flex items-center gap-3"
            >
              <span
                className={`flex items-center justify-center rounded-full ${
                  active ? "size-12 bg-deep-green text-white" : "size-10 border border-muted-grey/40 text-dark-text"
                }`}
              >
                {i + 1}
              </span>
              <span className={`text-lg text-dark-text ${active ? "font-semibold" : ""}`}>{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}