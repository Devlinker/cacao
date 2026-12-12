import React from "react";

export function BriskLogoMark({ className = "w-[30px] h-[30px]" }: { className?: string }) {
  // Four solid shapes with diagonal cuts through both bowls and rounded exterior corners
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Shape 1: Left stem with rounded top-left and bottom-left exterior corners */}
      <path d="M 6.5 2 H 10.5 V 30 H 6.5 C 4 30 2 28 2 25.5 V 6.5 C 2 4 4 2 6.5 2 Z" />
      {/* Shape 2: Upper bowl top crest ending at upper diagonal cut */}
      <path d="M 12.2 2 H 21.8 C 26.2 2 29 4.8 29 8.7 C 29 9.5 28.8 10.2 28.5 10.9 L 21.1 14.3 C 21.6 13.3 21.8 12.1 21.8 10.9 C 21.8 8.7 20.3 7.5 17.7 7.5 H 12.2 V 2 Z" />
      {/* Shape 3: Center spine & mid-bowl diagonal bridge */}
      <path d="M 12.2 13.4 L 27.1 13.4 C 25.7 15.1 23.6 16 21.2 16.3 C 24.7 16.8 27.4 18.2 28.8 20.5 L 18.9 24.9 C 21 23.9 22.1 22.5 22.1 20.9 C 22.1 18.7 20.4 17.6 17.7 17.6 H 12.2 V 13.4 Z" />
      {/* Shape 4: Lower bowl bottom sweep with rounded bottom-right corner */}
      <path d="M 12.2 24.6 H 18.2 C 20.2 24.6 21.6 24 22.4 23.1 L 29.6 19.8 C 29.9 20.7 30 21.8 30 22.9 C 30 27.4 26.8 30 21.9 30 H 12.2 V 24.6 Z" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function BasketIcon({ className = "w-[18px] h-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M6 10h12l-1.3 9H7.3L6 10Z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

export function PlusIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CheckIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M5 12.5 9.5 17 19 7" />
    </svg>
  );
}

export function CloseIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function LeafIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" />
      <path d="M2 21c0-3 1.9-5.5 5.1-6.2C9.6 14.3 12 13 13 12" />
    </svg>
  );
}

export function SproutIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M12 21v-9" />
      <path d="M12 12C12 7 15.5 4 20 4c0 4.5-3 8-8 8Z" />
      <path d="M12 14c0-4-3-6.5-7-6.5 0 4 2.5 6.5 7 6.5Z" />
    </svg>
  );
}

export function HeartIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />
    </svg>
  );
}

export function LightningIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

export function ChapterIcon({
  icon,
  className,
}: {
  icon: "leaf" | "sprout" | "heart" | "lightning";
  className?: string;
}) {
  switch (icon) {
    case "leaf":
      return <LeafIcon className={className} />;
    case "sprout":
      return <SproutIcon className={className} />;
    case "heart":
      return <HeartIcon className={className} />;
    case "lightning":
      return <LightningIcon className={className} />;
  }
}

