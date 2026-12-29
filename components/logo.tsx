import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";

const heading = localFont({ src: "../public/fonts/CalSans-SemiBold.woff2" });

export function Logo({ large = false }: { large?: boolean }) {
  return (
    <Link href="/" aria-label="TechHub" className="inline-flex shrink-0 items-center gap-1.5 rounded-md transition-opacity hover:opacity-80">
      <Image src="/logo.svg" alt="" width={large ? 80 : 40} height={large ? 44 : 22}
        className={large ? "h-auto w-16 dark:drop-shadow-[0_0_1px_white] sm:w-20" : "h-auto w-8 dark:drop-shadow-[0_0_1px_white] sm:w-10"} />
      <span className={heading.className + (large ? " text-4xl sm:text-5xl" : " text-xl")}>
        Tech<span className="rounded-md bg-primary px-1 py-0.5 text-black">Hub</span>
      </span>
    </Link>
  );
}
