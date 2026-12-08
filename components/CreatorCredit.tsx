import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export function CreatorCredit() {
  return (
    <a
      href="https://mba-dusky.vercel.app/"
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-r from-[#070b19] via-[#0b1128] to-[#111936] p-5 shadow-md transition-all hover:border-indigo-400/50 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:px-7 sm:py-6"
    >
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300/90">
          Created By
        </p>
        <p className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
          Muhammad Bilal
        </p>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors group-hover:text-indigo-200">
          <span>Explore my portfolio</span>
          <ArrowUpRight
            className="h-4 w-4 text-indigo-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </p>
      </div>

      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-inner sm:h-20 sm:w-20">
        <Image
          src="/images/muhammad-bilal.jpg"
          alt="Muhammad Bilal"
          fill
          sizes="80px"
          className="object-cover"
        />
      </div>
    </a>
  );
}
