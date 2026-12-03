import React from 'react';
import Image from 'next/image';

interface ShifaLogoProps {
  logoUrl?: string | null;
  showroomName?: string;
  tagline?: string;
  invert?: boolean;
}

export function ShifaLogo({
  logoUrl,
  showroomName = 'SHIFA STORES',
  tagline = 'Medavakkam · Bespoke Sofas',
  invert = false,
}: ShifaLogoProps) {
  if (logoUrl) {
    return (
      <div className="flex items-center gap-3">
        <div className="relative h-9 w-9 overflow-hidden border border-[#DED8CE] bg-white">
          <Image src={logoUrl} alt={showroomName} fill className="object-contain p-1" />
        </div>
        <div className="flex flex-col leading-none">
          <span
            className={`font-serif text-lg tracking-[0.18em] font-semibold uppercase ${
              invert ? 'text-white' : 'text-[#252525]'
            }`}
          >
            {showroomName}
          </span>
          <span
            className={`mt-1 text-[10px] tracking-[0.2em] uppercase ${
              invert ? 'text-white/70' : 'text-[#73695C]'
            }`}
          >
            {tagline}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          stroke={invert ? '#EDE8DF' : '#252525'}
          strokeWidth="1.25"
        />
        {/* Minimalist architectural sofa & S monogram mark */}
        <path
          d="M8 21.5V16.5C8 14.8431 9.34315 13.5 11 13.5H25C26.6569 13.5 28 14.8431 28 16.5V21.5"
          stroke={invert ? '#EDE8DF' : '#252525'}
          strokeWidth="1.3"
        />
        <path
          d="M6.5 18.5H9.5V24.5H26.5V18.5H29.5"
          stroke="#626B54"
          strokeWidth="1.5"
        />
        <line
          x1="10.5"
          y1="24.5"
          x2="10.5"
          y2="27"
          stroke={invert ? '#EDE8DF' : '#252525'}
          strokeWidth="1.3"
        />
        <line
          x1="25.5"
          y1="24.5"
          x2="25.5"
          y2="27"
          stroke={invert ? '#EDE8DF' : '#252525'}
          strokeWidth="1.3"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-[19px] sm:text-[21px] tracking-[0.18em] font-semibold uppercase ${
            invert ? 'text-white' : 'text-[#252525]'
          }`}
        >
          {showroomName}
        </span>
        <span
          className={`mt-1 text-[10px] tracking-[0.2em] uppercase ${
            invert ? 'text-[#EDE8DF]/75' : 'text-[#73695C]'
          }`}
        >
          Medavakkam · Chennai
        </span>
      </div>
    </div>
  );
}
