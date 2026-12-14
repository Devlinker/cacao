"use client";

import React, { useEffect, useRef, useState } from "react";
import { FLAVORS, FlavorRecord, formatCents, mediaUrl } from "@/lib/flavors";
import { PlusIcon } from "./Icons";

interface ShopSectionProps {
  activeFlavorIndex: number;
  hideActiveShopImage: boolean;
  reducedMotion: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  activeCardImgRefs: React.MutableRefObject<(HTMLImageElement | null)[]>;
  onAddSingle: (flavor: FlavorRecord) => void;
  onCardLayoutChange: () => void;
}

export function ShopSection({
  activeFlavorIndex,
  hideActiveShopImage,
  reducedMotion,
  sectionRef,
  activeCardImgRefs,
  onAddSingle,
  onCardLayoutChange,
}: ShopSectionProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);

    const ro = new ResizeObserver(() => onCardLayoutChange());
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, [onCardLayoutChange]);

  // Compute stagger index skipping the static active card
  let nonActiveOrder = 0;

  return (
    <section
      id="shop"
      ref={sectionRef}
      aria-label="Shop"
      className="relative z-10 w-full bg-[#F5EFE2] text-[#17201C] pt-[115px] sm:pt-[140px] pb-[84px] sm:pb-[120px] px-[16px] sm:px-[min(3.4vw,42px)]"
    >
      <div className="max-w-[1220px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-[min(4.2vw,51px)]">
        <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.93] text-[12.5vw] sm:text-[min(6.5vw,79px)]">
          <span className="block">Pick</span>
          <span className="block">your bar</span>
        </h2>

        <p className="font-mono-brisk text-[13.5px] sm:text-[14.5px] leading-[1.55] max-w-[38ch] text-[#17201C]/85">
          Start with cool mint, tart raspberry or a hit of espresso. Pick a
          favorite, or mix three in a pack.
        </p>
      </div>

      <div
        ref={gridRef}
        className="grid grid-cols-2 gap-[12px] sm:grid-cols-5 sm:gap-[min(1.2vw,15px)]"
      >
        {FLAVORS.map((flavor, idx) => {
          const isActiveLanding = idx === activeFlavorIndex;
          const staggerIdx = isActiveLanding ? 0 : nonActiveOrder++;
          const shouldHideImg = isActiveLanding && hideActiveShopImage;
          const showRevealed = revealed || reducedMotion || isActiveLanding;

          return (
            <article
              key={flavor.id}
              data-flavor-card={flavor.id}
              className="shop-card-reveal relative rounded-[18px] sm:rounded-[20px] p-4 sm:p-[min(1.25vw,16px)] flex flex-col justify-between min-h-[240px] sm:min-h-[min(25vw,305px)]"
              style={{
                backgroundColor: flavor.tileTone,
                opacity: showRevealed ? 1 : 0,
                transform: showRevealed ? "translate3d(0, 0, 0)" : "translate3d(0, 28px, 0)",
                transitionDelay:
                  isActiveLanding || reducedMotion ? "0ms" : `${staggerIdx * 80}ms`,
              }}
            >
              <h3 className="font-display uppercase text-center text-[#17201C] text-[15px] sm:text-[min(1.18vw,15px)] leading-[1.04] tracking-[-0.03em] pt-1">
                {flavor.name}
              </h3>

              <div className="my-3 sm:my-4 flex items-center justify-center">
                {failedImages[flavor.id] ? (
                  <div className="h-[34vw] sm:h-[min(17vw,207px)] w-full flex flex-col items-center justify-center rounded-xl border border-[#17201C]/20 p-3 text-center">
                    <span className="font-display uppercase text-sm text-[#17201C]">
                      {flavor.name}
                    </span>
                    <span className="font-mono-brisk text-xs mt-1 text-[#17201C]/80">
                      {formatCents(flavor.priceCents)}
                    </span>
                  </div>
                ) : (
                  <img
                    ref={(el) => {
                      activeCardImgRefs.current[idx] = el;
                    }}
                    src={mediaUrl(flavor.wrappedImage)}
                    alt={`${flavor.name} protein bar`}
                    draggable={false}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [flavor.id]: true }))
                    }
                    className="h-[34vw] sm:h-[min(17vw,207px)] w-auto max-w-full object-contain select-none"
                    style={{
                      opacity: shouldHideImg ? 0 : 1,
                    }}
                  />
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono-brisk text-[12.5px] sm:text-[13px] font-medium text-[#17201C]/85">
                  {formatCents(flavor.priceCents)}
                </span>
                <button
                  type="button"
                  onClick={() => onAddSingle(flavor)}
                  aria-label={`Add ${flavor.name} ${formatCents(flavor.priceCents)} to basket`}
                  className="w-[36px] h-[36px] sm:w-[38px] sm:h-[38px] rounded-full bg-[#17201C] text-[#F5EFE2] flex items-center justify-center transition-transform active:scale-95 hover:scale-105 cursor-pointer"
                >
                  <PlusIcon className="w-[17px] h-[17px]" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      </div>
    </section>
  );
}

