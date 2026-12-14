"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { NAV_ITEMS, SectionId } from "@/lib/flavors";
import { BasketIcon, BriskLogoMark } from "./Icons";

interface HeaderProps {
  activeSection: SectionId;
  isDarkInk: boolean;
  cartCount: number;
  reducedMotion: boolean;
  onNavigate: (section: SectionId) => void;
  onOpenBasket: () => void;
  onOpenUpdates: () => void;
  basketButtonRef: React.RefObject<HTMLButtonElement | null>;
}

interface PillMetric {
  left: number;
  width: number;
  ready: boolean;
}

export function Header({
  activeSection,
  isDarkInk,
  cartCount,
  reducedMotion,
  onNavigate,
  onOpenBasket,
  onOpenUpdates,
  basketButtonRef,
}: HeaderProps) {
  const railRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Record<SectionId, HTMLButtonElement | null>>({
    flavors: null,
    unwrapped: null,
    shop: null,
    "mix-a-pack": null,
  });

  const [pill, setPill] = useState<PillMetric>({ left: 4, width: 0, ready: false });

  const measurePill = useCallback(() => {
    const rail = railRef.current;
    const btn = tabRefs.current[activeSection];
    if (!rail || !btn) return;
    const left = btn.offsetLeft;
    const width = btn.offsetWidth;
    setPill((prev) =>
      prev.left === left && prev.width === width && prev.ready
        ? prev
        : { left, width, ready: true }
    );
  }, [activeSection]);

  useLayoutEffect(() => {
    measurePill();
  }, [measurePill]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const ro = new ResizeObserver(() => measurePill());
    ro.observe(rail);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => measurePill());
    }
    window.addEventListener("resize", measurePill, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measurePill);
    };
  }, [measurePill]);

  const inkColor = isDarkInk ? "#17201C" : "#F5EFE2";
  const outlineBorder = isDarkInk
    ? "rgba(23, 32, 28, 0.28)"
    : "rgba(245, 239, 226, 0.34)";
  const railBg = isDarkInk
    ? "rgba(255, 255, 255, 0.45)"
    : "rgba(23, 32, 28, 0.24)";
  const railBorder = isDarkInk
    ? "rgba(23, 32, 28, 0.16)"
    : "rgba(245, 239, 226, 0.22)";

  return (
    <header
      className="fixed z-40 pointer-events-none top-[14px] left-0 right-0 sm:top-[3.3svh] px-[16px] sm:px-[min(2.9vw,35px)] transition-colors duration-300"
      style={{ color: inkColor }}
    >
      <div className="max-w-[1220px] mx-auto relative flex items-center justify-between gap-2 md:gap-3">
        {/* Left: Brisk home mark */}
        <button
          type="button"
          onClick={() => onNavigate("flavors")}
          aria-label="Brisk home"
          className="pointer-events-auto inline-flex items-center gap-[8px] rounded-full py-1 pr-1.5 transition-opacity hover:opacity-85 cursor-pointer shrink-0"
          style={{ color: inkColor }}
        >
          <BriskLogoMark className="w-[30px] h-[30px] shrink-0" />
          <span className="brisk-wordmark text-[26px] sm:text-[28px] tracking-[-0.055em] select-none">
            BRISK
          </span>
        </button>

        {/* Center navigation rail: row 2 at 45px below on compact (<640px), flex flow on tablet (640-900px), centered absolute on desktop (>900px) */}
        <nav
          ref={railRef}
          aria-label="Page sections"
          className="pointer-events-auto absolute left-1/2 -translate-x-1/2 top-[45px] sm:static sm:translate-x-0 sm:top-auto min-[901px]:absolute min-[901px]:left-1/2 min-[901px]:-translate-x-1/2 h-[37px] sm:h-[39px] p-[4px] rounded-full flex items-center whitespace-nowrap max-w-[calc(100vw-24px)]"
          style={{
            backgroundColor: railBg,
            border: `1px solid ${railBorder}`,
            backdropFilter: "blur(15px)",
            WebkitBackdropFilter: "blur(15px)",
          }}
        >
          {/* Animated white pill behind current section */}
          <span
            aria-hidden="true"
            className="absolute top-[4px] bottom-[4px] left-0 rounded-full bg-white shadow-[0_1px_6px_rgba(0,0,0,0.12)] pointer-events-none"
            style={{
              width: pill.width,
              transform: `translate3d(${pill.left}px, 0, 0)`,
              opacity: pill.ready ? 1 : 0,
              transition: reducedMotion
                ? "none"
                : "transform 280ms cubic-bezier(.22,.75,.2,1), width 280ms cubic-bezier(.22,.75,.2,1)",
            }}
          />

          {NAV_ITEMS.map((item) => {
            const isSelected = activeSection === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                type="button"
                aria-current={isSelected ? "location" : undefined}
                onClick={() => onNavigate(item.id)}
                className={`relative z-10 h-full px-3 sm:px-3.5 rounded-full text-[12px] sm:text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                  !pill.ready && isSelected ? "bg-white shadow-[0_1px_6px_rgba(0,0,0,0.12)]" : ""
                }`}
                style={{
                  color: isSelected ? "#17201C" : inkColor,
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("mix-a-pack")}
            className="hidden min-[901px]:inline-flex h-[37px] px-4 rounded-full items-center justify-center text-[13px] font-semibold tracking-[-0.01em] transition-colors cursor-pointer hover:bg-white/10"
            style={{
              border: `1px solid ${outlineBorder}`,
              color: inkColor,
            }}
          >
            Pack deal
          </button>

          <button
            ref={basketButtonRef}
            type="button"
            onClick={onOpenBasket}
            aria-label={
              cartCount > 0
                ? `Open basket, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
                : "Open basket"
            }
            className="relative inline-flex h-[37px] w-[37px] rounded-full items-center justify-center transition-colors cursor-pointer hover:bg-white/10"
            style={{
              border: `1px solid ${outlineBorder}`,
              color: inkColor,
            }}
          >
            <BasketIcon className="w-[17px] h-[17px]" />
            {cartCount > 0 && (
              <span
                data-testid="basket-count"
                className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#C5D59D] text-[#17201C] text-[11px] font-bold leading-none flex items-center justify-center shadow-sm"
              >
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenUpdates}
            className="inline-flex h-[37px] px-3.5 sm:px-4 rounded-full items-center justify-center text-[12.5px] sm:text-[13px] font-semibold tracking-[-0.01em] transition-transform active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: isDarkInk ? "#17201C" : "#F5EFE2",
              color: isDarkInk ? "#F5EFE2" : "#17201C",
            }}
          >
            Get updates
          </button>
        </div>
      </div>
    </header>
  );
}

