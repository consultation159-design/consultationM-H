import Link from "next/link";
import { Icon } from "@/components/icons";

export function Logo({
  dark = false,
  className = "",
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={`flex items-center gap-3 ${className}`}>
      <span
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          dark ? "bg-gold text-ink" : "bg-ink text-gold"
        }`}
      >
        <Icon name="compass" className="h-5 w-5" />
      </span>
      <span className="leading-none">
        <span
          className={`display block text-[1.3rem] font-semibold tracking-tight ${
            dark ? "text-white" : "text-ink"
          }`}
        >
          Masar
        </span>
        <span
          className={`mt-1 block text-[0.52rem] font-semibold uppercase tracking-[0.34em] ${
            dark ? "text-sand/50" : "text-ink-soft"
          }`}
        >
          Careers
        </span>
      </span>
    </Link>
  );
}
