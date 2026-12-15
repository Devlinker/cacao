"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FLAVORS,
  FlavorId,
  FlavorRecord,
  PACK_PRICE_CENTS,
  SINGLE_PRICE_CENTS,
  formatCents,
  mediaUrl,
} from "@/lib/flavors";
import { ArrowRightIcon, CheckIcon, CloseIcon, PlusIcon } from "./Icons";

export interface FlightSourceItem {
  image: string;
  rect: DOMRect;
}

interface PackBuilderSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  onAddPack: (flavors: FlavorRecord[], flightItems: FlightSourceItem[]) => void;
}

const SOCKET_POSITIONS = [
  { left: "50%", top: "32%", tilt: "0deg", label: "01" },
  { left: "31%", top: "61%", tilt: "-5deg", label: "02" },
  { left: "69%", top: "61%", tilt: "5deg", label: "03" },
] as const;

const FULL_VALUE_CENTS = SINGLE_PRICE_CENTS * 3;
const SAVINGS_CENTS = FULL_VALUE_CENTS - PACK_PRICE_CENTS;

export function PackBuilderSection({
  sectionRef,
  reducedMotion,
  onAddPack,
}: PackBuilderSectionProps) {
  const [selectedIds, setSelectedIds] = useState<FlavorId[]>([]);
  const [justAdded, setJustAdded] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const socketImgRefs = useRef<(HTMLImageElement | null)[]>([null, null, null]);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  const isFull = selectedIds.length >= 3;

  const toggleFlavor = (id: FlavorId) => {
    setJustAdded(false);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const removeAtSlot = (slotIdx: number) => {
    setJustAdded(false);
    setSelectedIds((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleQuickFill = () => {
    setJustAdded(false);
    setSelectedIds((prev) => {
      if (prev.length >= 3) return prev;
      const remaining = FLAVORS.map((f) => f.id).filter((id) => !prev.includes(id));
      return [...prev, ...remaining.slice(0, 3 - prev.length)];
    });
  };

  const handleClear = () => {
    setJustAdded(false);
    setSelectedIds([]);
  };

  const handleSubmitPack = () => {
    if (selectedIds.length !== 3) return;
    const chosenFlavors = selectedIds
      .map((id) => FLAVORS.find((f) => f.id === id))
      .filter((f): f is FlavorRecord => Boolean(f));
    if (chosenFlavors.length !== 3) return;

    const flightItems: FlightSourceItem[] = [];
    if (!reducedMotion) {
      for (let i = 0; i < 3; i++) {
        const imgEl = socketImgRefs.current[i];
        const fl = chosenFlavors[i]!;
        if (imgEl) {
          flightItems.push({
            image: mediaUrl(fl.wrappedImage),
            rect: imgEl.getBoundingClientRect(),
          });
        }
      }
    }

    onAddPack(chosenFlavors, flightItems);
    setSelectedIds([]);
    setJustAdded(true);
    if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 2600);
  };

  const latestSelectedFlavor =
    selectedIds.length > 0
      ? FLAVORS.find((f) => f.id === selectedIds[selectedIds.length - 1]) ?? null
      : null;

  const stageTint = latestSelectedFlavor?.baseTone ?? "#3C6252";

  return (
    <section
      id="mix-a-pack"
      ref={sectionRef}
      aria-label="Mix a pack"
      className="relative z-30 w-full overflow-hidden bg-[#151C19] text-[#F5EFE2] pt-[110px] pb-[88px] sm:py-[112px] px-[16px] sm:px-[min(4.5vw,55px)]"
    >
      {/* Subtle ambient section glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 75% 50%, rgba(197, 213, 157, 0.07) 0%, transparent 55%)",
        }}
      />

      <div className="relative z-10 max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-14 items-center">
        {/* Left: Builder controls */}
        <div className="flex flex-col">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#F5EFE2]/[0.07] border border-[#F5EFE2]/15 text-[11px] font-mono-brisk uppercase tracking-[0.08em] text-[#C5D59D] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5D59D]" />
            <span>Custom 3-Pack Builder</span>
          </div>

          <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.95] text-[10.4vw] sm:text-[52px] lg:text-[60px]">
            <span className="block">Make it</span>
            <span className="block">
              a{" "}
              <span className="inline-flex items-center justify-center bg-[#F5EFE2] text-[#17201C] rounded-[0.2em] px-[0.24em] py-[0.02em] mx-[0.04em] leading-[0.95] shadow-[0_6px_20px_rgba(245,239,226,0.18)]">
                3
              </span>{" "}
              pack
            </span>
            <span className="block text-[#C5D59D]">
              save {formatCents(SAVINGS_CENTS)}
            </span>
          </h2>

          <div className="mt-4 mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-brisk text-[13px] sm:text-[14px] text-[#F5EFE2]/75">
            <span>Choose any three distinct bars for</span>
            <span className="inline-flex items-center gap-2">
              <span className="line-through text-[#F5EFE2]/45">
                {formatCents(FULL_VALUE_CENTS)}
              </span>
              <span className="text-[#F5EFE2] font-semibold bg-[#F5EFE2]/10 px-2 py-0.5 rounded-md">
                {formatCents(PACK_PRICE_CENTS)}
              </span>
            </span>
          </div>

          {/* Screen-reader live selection count */}
          <div className="sr-only" role="status" aria-live="polite">
            {selectedIds.length} of 3 flavors selected
          </div>

          {/* Live 3-slot pill summary bar */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {SOCKET_POSITIONS.map((slot, idx) => {
              const fid = selectedIds[idx];
              const fl = fid ? FLAVORS.find((f) => f.id === fid) ?? null : null;
              return (
                <div
                  key={slot.label}
                  className={`flex items-center gap-2 rounded-xl px-2.5 py-2 border text-[11px] font-mono-brisk transition-all ${
                    fl
                      ? "bg-[#F5EFE2]/[0.09] border-[#F5EFE2]/25 text-[#F5EFE2]"
                      : "bg-[#F5EFE2]/[0.03] border-dashed border-[#F5EFE2]/15 text-[#F5EFE2]/45"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/25"
                    style={{
                      backgroundColor: fl ? fl.tileTone : "transparent",
                    }}
                  />
                  <span className="truncate">
                    {fl ? fl.name : `Slot ${slot.label}`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Five tactile flavor cards */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3 w-full">
            {FLAVORS.map((flavor) => {
              const isSelected = selectedIds.includes(flavor.id);
              const isDisabled = isFull && !isSelected;

              return (
                <button
                  key={flavor.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isDisabled}
                  onClick={() => toggleFlavor(flavor.id)}
                  className={`group relative aspect-[3/4] rounded-[14px] sm:rounded-[16px] p-2 sm:p-2.5 flex flex-col items-center justify-between text-center transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden ${
                    isSelected
                      ? "ring-2 ring-[#F5EFE2] ring-offset-2 ring-offset-[#151C19] -translate-y-1 shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
                      : "hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
                  }`}
                  style={{ backgroundColor: flavor.tileTone, color: "#17201C" }}
                >
                  {/* Soft glossy top sheen */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-black/15"
                  />

                  {/* Round check indicator */}
                  <span
                    aria-hidden="true"
                    className={`relative z-10 self-end w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-[#17201C] text-[#C5D59D] scale-105 shadow-sm"
                        : "border border-[#17201C]/30 bg-white/35 text-transparent"
                    }`}
                  >
                    <CheckIcon className="w-[10px] h-[10px] sm:w-[11px] sm:h-[11px]" />
                  </span>

                  <div className="relative z-10 w-full flex-1 flex items-center justify-center min-h-0 py-1">
                    {failedImages[flavor.id] ? (
                      <span className="font-display text-[9px] uppercase leading-tight">
                        {flavor.name}
                      </span>
                    ) : (
                      <img
                        src={mediaUrl(flavor.wrappedImage)}
                        alt=""
                        draggable={false}
                        onError={() =>
                          setFailedImages((p) => ({ ...p, [flavor.id]: true }))
                        }
                        className={`h-full max-h-full w-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.28)] transition-transform duration-300 ${
                          isSelected
                            ? "scale-105"
                            : "group-hover:scale-105 group-hover:-rotate-2"
                        }`}
                      />
                    )}
                  </div>

                  <span className="relative z-10 font-display uppercase text-[8.5px] sm:text-[9.5px] leading-[1.04] tracking-[-0.02em] w-full text-center">
                    {flavor.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Add to cart CTA & quick actions */}
          <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!isFull}
              onClick={handleSubmitPack}
              className={`h-[48px] sm:h-[52px] px-7 rounded-full inline-flex items-center gap-3 text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                justAdded
                  ? "bg-[#C5D59D] text-[#17201C] shadow-[0_10px_28px_rgba(197,213,157,0.3)]"
                  : isFull
                    ? "bg-[#F5EFE2] text-[#17201C] hover:bg-[#C5D59D] shadow-[0_10px_30px_rgba(245,239,226,0.22)]"
                    : "bg-[#F5EFE2] text-[#17201C]"
              }`}
            >
              <span>{justAdded ? "Added to cart" : "Add to cart"}</span>
              <span className="font-mono-brisk text-[13.5px] opacity-80">
                {formatCents(PACK_PRICE_CENTS)}
              </span>
              {justAdded ? (
                <CheckIcon className="w-4 h-4" />
              ) : (
                <ArrowRightIcon className="w-4 h-4" />
              )}
            </button>

            {!isFull && (
              <button
                type="button"
                onClick={handleQuickFill}
                className="h-[48px] sm:h-[52px] px-5 rounded-full border border-[#F5EFE2]/25 text-[#F5EFE2] text-[13px] font-mono-brisk hover:bg-[#F5EFE2]/10 transition-colors cursor-pointer"
              >
                Quick mix
              </button>
            )}

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="h-[48px] sm:h-[52px] px-4 rounded-full text-[#F5EFE2]/65 hover:text-[#F5EFE2] text-[12.5px] font-mono-brisk transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}

            <span className="ml-auto font-mono-brisk text-[12.5px] text-[#F5EFE2]/70">
              {selectedIds.length}/3 selected
            </span>
          </div>
        </div>

        {/* Right (below on phone): Glass circular showcase stage */}
        <div className="flex items-center justify-center w-full">
          <div
            className="relative isolate w-full aspect-square max-w-[min(100%,56svh)] sm:max-w-[min(100%,520px)] rounded-full flex items-center justify-center border border-[#F5EFE2]/12 bg-[#101613]/70 shadow-[0_32px_90px_rgba(0,0,0,0.5)] transition-colors duration-500"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 50%, ${stageTint}88 0%, ${stageTint}38 45%, rgba(16, 22, 19, 0.92) 78%)`,
            }}
          >
            {/* Inner concentric orbit ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[7%] rounded-full border border-dashed border-[#F5EFE2]/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[19%] rounded-full border border-[#F5EFE2]/[0.07]"
            />

            {SOCKET_POSITIONS.map((pos, slotIdx) => {
              const flavorId = selectedIds[slotIdx];
              const flavor = flavorId
                ? FLAVORS.find((f) => f.id === flavorId) ?? null
                : null;

              return (
                <div
                  key={slotIdx}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center"
                  style={{
                    left: pos.left,
                    top: pos.top,
                    width: "30%",
                    height: "39%",
                  }}
                >
                  {flavor ? (
                    <div
                      className="relative w-full h-full flex flex-col items-center justify-center transition-transform duration-300"
                      style={{
                        transform: reducedMotion ? "none" : `rotate(${pos.tilt})`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => removeAtSlot(slotIdx)}
                        aria-label={`Remove ${flavor.name} from slot ${slotIdx + 1}`}
                        className="z-10 mb-1 w-[26px] h-[26px] rounded-full bg-[#17201C] text-[#F5EFE2] border border-[#F5EFE2]/40 flex items-center justify-center hover:bg-[#C5D59D] hover:text-[#17201C] transition-colors cursor-pointer shadow-md"
                      >
                        <CloseIcon className="w-3 h-3" />
                      </button>

                      <div className="w-full flex-1 flex items-center justify-center min-h-0">
                        {failedImages[flavor.id] ? (
                          <span className="font-display text-[10px] uppercase text-[#F5EFE2] bg-[#17201C]/80 px-2 py-1 rounded">
                            {flavor.name}
                          </span>
                        ) : (
                          <img
                            ref={(el) => {
                              socketImgRefs.current[slotIdx] = el;
                            }}
                            src={mediaUrl(flavor.wrappedImage)}
                            alt={flavor.name}
                            draggable={false}
                            className="h-full w-auto max-w-full object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.5)]"
                          />
                        )}
                      </div>

                      <span className="mt-1 px-2 py-0.5 rounded-full bg-[#151C19]/85 border border-[#F5EFE2]/15 font-mono-brisk text-[9px] uppercase tracking-[0.04em] text-[#F5EFE2]/90 whitespace-nowrap">
                        {flavor.name}
                      </span>
                    </div>
                  ) : (
                    <div
                      aria-label={`Empty pack slot ${slotIdx + 1}`}
                      className="w-[66px] h-[66px] sm:w-[82px] sm:h-[82px] rounded-full border border-dashed border-[#F5EFE2]/35 bg-[#151C19]/60 backdrop-blur-sm flex flex-col items-center justify-center gap-0.5 text-[#F5EFE2]/75 shadow-inner"
                    >
                      <PlusIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="font-mono-brisk text-[9px] opacity-65">
                        {pos.label}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Bottom status pill inside circular stage */}
            {/* <div className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#151C19]/80 border border-[#F5EFE2]/15 backdrop-blur-sm font-mono-brisk text-[10px] uppercase tracking-[0.08em] text-[#F5EFE2]/80 whitespace-nowrap">
              {isFull
                ? "Pack ready • Click add to cart"
                : `${3 - selectedIds.length} more ${3 - selectedIds.length === 1 ? "bar" : "bars"} to unlock deal`}
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
}
