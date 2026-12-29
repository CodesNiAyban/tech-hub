import Link from "next/link";
import localFont from "next/font/local";

const heading = localFont({ src: "../public/fonts/CalSans-SemiBold.woff2" });

export const Logo = () => (
  <Link href="/" className="inline-flex shrink-0 items-center gap-2 rounded-md transition-opacity hover:opacity-80">
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#ff9b27"/>
      <path d="M6 12L16 7l10 5-10 5zM6 17l10 5 10-5M6 22l10 5 10-5" fill="none" stroke="#211c16" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
    <span className={heading.className + " text-[22px] leading-none tracking-tight"}>TechHub</span>
  </Link>
);
