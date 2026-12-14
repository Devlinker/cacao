"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FLAVORS,
  FlavorId,
  FlavorRecord,
  PACK_PRICE_CENTS,
  formatCents,
  mediaUrl,
} from "@/lib/flavors";
import { CheckIcon, CloseIcon, PlusIcon } from "./Icons";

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
  { left: "50%", top: "36%" },
  { left: "34%", top: "60%" },
  { left: "66%", top: "60%" },
] as const;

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

  return (
    <section
      id="mix-a-pack"
      ref={sectionRef}
      aria-label="Mix a pack"
      className="relative z-30 w-full bg-[#151C19] text-[#F5EFE2] pt-[115px] pb-[80px] sm:py-[104px] px-[16px] sm:px-[min(4.5vw,55px)]"
    >
      <div className="max-w-[1220px] mx-auto grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] gap-10 md:gap-12 items-center">
        {/* Left: Builder controls */}
        <div className="flex flex-col">
          <h2 className="font-display uppercase tracking-[-0.04em] leading-[0.96] text-[10.8vw] sm:text-[52px] lg:text-[62px]">
            <span className="block">Make it</span>
            <span className="block">
              a{" "}
              <span className="inline-flex items-center justify-center bg-[#F5EFE2] text-[#17201C] rounded-[0.2em] px-[0.24em] py-[0.02em] mx-[0.04em] leading-[0.95]">
                3
              </span>{" "}
              pack
            </span>
            <span className="block text-[#C5D59D]">save $1.49</span>
          </h2>

          <p className="font-mono-brisk text-[13px] sm:text-[14px] text-[#F5EFE2]/75 mt-4 mb-6">
            Choose any three distinct bars for{" "}
            <span className="text-[#F5EFE2] font-semibold">
              {formatCents(PACK_PRICE_CENTS)}
            </span>
            .
          </p>

          {/* Screen-reader live selection count */}
          <div className="sr-only" role="status" aria-live="polite">
            {selectedIds.length} of 3 flavors selected
          </div>

          {/* Five evenly spaced square choices */}
          <div className="grid grid-cols-5 gap-2 sm:gap-3 w-full">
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
                  className={`group relative aspect-square rounded-[12px] sm:rounded-[14px] p-1.5 sm:p-2.5 flex flex-col items-center justify-between text-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isSelected
                      ? "ring-2 ring-[#F5EFE2] ring-offset-2 ring-offset-[#151C19]"
                      : "hover:-translate-y-0.5"
                  }`}
                  style={{ backgroundColor: flavor.tileTone, color: "#17201C" }}
                >
                  {/* Round check indicator */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-1.5 right-1.5 w-[16px] h-[16px] sm:w-[20px] sm:h-[20px] rounded-full flex items-center justify-center transition-colors ${
                      isSelected
                        ? "bg-[#17201C] text-[#F5EFE2]"
                        : "border border-[#17201C]/35 bg-white/30 text-transparent"
                    }`}
                  >
                    <CheckIcon className="w-[9px] h-[9px] sm:w-[11px] sm:h-[11px]" />
                  </span>

                  <div className="w-full flex-1 flex items-center justify-center min-h-0 pt-2 pb-1">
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
                        className="h-full max-h-full w-auto object-contain"
                      />
                    )}
                  </div>

                  <span className="font-display uppercase text-[7.5px] sm:text-[9.5px] leading-[1.02] tracking-[-0.02em] w-full text-center">
                    {flavor.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Add to cart CTA */}
          <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={!isFull}
              onClick={handleSubmitPack}
              className={`h-[48px] sm:h-[52px] px-7 rounded-full inline-flex items-center gap-3 text-[14px] sm:text-[15px] font-bold tracking-[-0.01em] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                justAdded
                  ? "bg-[#C5D59D] text-[#17201C]"
                  : "bg-[#F5EFE2] text-[#17201C] enabled:hover:bg-[#C5D59D] enabled:focus:bg-[#C5D59D] enabled:focus-visible:bg-[#C5D59D]"
              }`}
            >
              <span>{justAdded ? "Added to cart" : "Add to cart"}</span>
              <span className="font-mono-brisk text-[13.5px] opacity-85">
                {formatCents(PACK_PRICE_CENTS)}
              </span>
            </button>

            <span className="font-mono-brisk text-[12.5px] text-[#F5EFE2]/70">
              {selectedIds.length}/3 selected
            </span>
          </div>
        </div>

        {/* Right (below on phone): Isolated radial-glow triangle socket arrangement */}
        <div className="flex items-center justify-center w-full">
          <div
            className="relative isolate w-full aspect-square max-w-[min(100%,58svh)] sm:max-w-[min(100%,78svh)] rounded-full flex items-center justify-center"
            style={{
              background:
                "radial-gradient(circle at 50% 52%, #82AD96 0%, #628D77 23%, #3C6252 50%, #253C32 72%, transparent 100%)",
            }}
          >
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
                    height: "36%",
                  }}
                >
                  {flavor ? (
                    <div className="relative w-full h-full flex flex-col items-center justify-center">
                      <button
                        type="button"
                        onClick={() => removeAtSlot(slotIdx)}
                        aria-label={`Remove ${flavor.name} from slot ${slotIdx + 1}`}
                        className="z-10 mb-1 w-[26px] h-[26px] rounded-full bg-[#17201C] text-[#F5EFE2] border border-[#F5EFE2]/35 flex items-center justify-center hover:bg-[#C5D59D] hover:text-[#17201C] transition-colors cursor-pointer shadow-md"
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
                            className="h-full w-auto max-w-full object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.42)]"
                          />
                        )}
                      </div>
                    </div>
                  ) : (
                    <div
                      aria-label={`Empty pack slot ${slotIdx + 1}`}
                      className="w-[62px] h-[62px] sm:w-[76px] sm:h-[76px] rounded-full border border-dashed border-[#F5EFE2]/55 bg-[#151C19]/35 flex items-center justify-center text-[#F5EFE2]/80"
                    >
                      <PlusIcon className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
