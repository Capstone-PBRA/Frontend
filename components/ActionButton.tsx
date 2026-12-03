// Displays two action buttons 
// One takes users to the estimator inputs and the other takes users to the "How it works" section

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ActionButtons = () => (
  <div className="flex items-center justify-center gap-4">
    <Link
      href="/inputs"
      className="inline-flex items-center gap-2 rounded-full bg-forest-green px-7 py-3 text-base font-medium text-white transition-colors hover:bg-deep-green"
    >
      Start an estimate <ArrowRight className="size-4" />
    </Link>
    <Link
      href="#how-it-works"
      className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-base text-dark-text transition-colors hover:bg-soft-beige"
    >
      How it works <ArrowRight className="size-4" />
    </Link>
  </div>
);
export default ActionButtons;