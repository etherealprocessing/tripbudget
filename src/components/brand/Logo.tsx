import Link from "next/link";
import { cn } from "@/lib/utils";

/** TripBudget wordmark: leaf icon + "Trip" (Playfair italic) + "Budget" (Inter semibold). */
export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2", className)}
      aria-label="TripBudget home"
    >
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-jungle text-sun transition-colors group-hover:bg-jungle-700">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <path d="M12 2c-1 4-4 6-8 6.3 2.6 1.3 3.6 3.6 3.2 6.2 2-1.4 3.6-1 4.8.4-.2-2.7.9-4.7 3.2-5.9-2.8-.4-4.6-2.3-5.4-5.6-.9 3.3-2.7 5.2-5.5 5.6 2.3 1.2 3.4 3.2 3.2 5.9 1.2-1.4 2.8-1.8 4.8-.4-.4-2.6.6-4.9 3.2-6.2C16 8 13 6 12 2z" />
        </svg>
      </span>
      <span className="text-xl leading-none">
        <span className="font-display italic text-brand">Trip</span>
        <span className="font-sans font-semibold text-ink">Budget</span>
      </span>
    </Link>
  );
}
