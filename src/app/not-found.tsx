import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F7F5F0] px-4 py-16 text-center">
      <p className="text-[11px] font-medium tracking-[0.2em] text-[#626B54] uppercase">
        SHIFA STORES
      </p>
      <h1 className="mt-3 font-serif text-4xl text-[#252525] sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#4F4D49]">
        The sofa or showroom page you requested may have been moved or unpublished.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/sofas"
          className="inline-flex items-center gap-2 bg-[#252525] px-5 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase"
        >
          <span>Explore Sofa Collection</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/"
          className="border border-[#DED8CE] bg-white px-5 py-3 text-xs font-medium tracking-[0.1em] text-[#252525] uppercase"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
