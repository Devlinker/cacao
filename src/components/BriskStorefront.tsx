"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CartLine,
  createCartLineId,
  loadCart,
  saveCart,
} from "@/lib/cart";
import {
  FLAVORS,
  FlavorRecord,
  PACK_PRICE_CENTS,
  SectionId,
  clamp,
  smoothstep,
} from "@/lib/flavors";
import { BasketDialog, UpdatesDialog } from "./Dialogs";
import { Header } from "./Header";
import { FlightSourceItem, PackBuilderSection } from "./PackBuilderSection";
import { SharedStage } from "./SharedStage";
import { ShopSection } from "./ShopSection";

interface ActiveFlight {
  rafId: number | null;
  cleanup: () => void;
}

export function BriskStorefront() {
  const commonContainerRef = useRef<HTMLDivElement | null>(null);
  const unwrappedRef = useRef<HTMLElement | null>(null);
  const shopRef = useRef<HTMLElement | null>(null);
  const packRef = useRef<HTMLElement | null>(null);
  const basketButtonRef = useRef<HTMLButtonElement | null>(null);
  const activeCardImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const flightOverlayRef = useRef<HTMLDivElement | null>(null);
  const activeFlightRef = useRef<ActiveFlight | null>(null);
  const programmaticChapterScrollRef = useRef<{
    targetY: number;
    chapterIdx: number;
    expiresAt: number;
  } | null>(null);

  const [targetSlot, setTargetSlot] = useState<number>(0);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<SectionId>("flavors");
  const [isDarkHeaderInk, setIsDarkHeaderInk] = useState<boolean>(false);
  const [isStageVisible, setIsStageVisible] = useState<boolean>(true);
  const [hideActiveShopImage, setHideActiveShopImage] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [basketOpen, setBasketOpen] = useState<boolean>(false);
  const [updatesOpen, setUpdatesOpen] = useState<boolean>(false);

  const activeFlavorIndex = ((targetSlot % 5) + 5) % 5;
  const activeFlavorIndexRef = useRef<number>(activeFlavorIndex);
  activeFlavorIndexRef.current = activeFlavorIndex;

  // Hydrate cart from sessionStorage on mount
  useEffect(() => {
    setCartLines(loadCart());
  }, []);

  // Track prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Pause halo rings when sticky stage container leaves viewport
  useEffect(() => {
    const el = commonContainerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsStageVisible(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll listener for active section, header ink mode, and active chapter stop
  useEffect(() => {
    const updateScrollState = () => {
      const vh = window.innerHeight || 1;
      const unwrappedTop = unwrappedRef.current?.getBoundingClientRect().top ?? Infinity;
      const shopTop = shopRef.current?.getBoundingClientRect().top ?? Infinity;
      const packTop = packRef.current?.getBoundingClientRect().top ?? Infinity;

      // Active navigation section thresholds
      let nextSection: SectionId = "flavors";
      if (packTop <= vh * 0.44) {
        nextSection = "mix-a-pack";
      } else if (shopTop <= vh * 0.44) {
        nextSection = "shop";
      } else if (unwrappedTop <= vh * 0.55) {
        nextSection = "unwrapped";
      }
      setActiveSection((prev) => (prev === nextSection ? prev : nextSection));

      // Header ink is dark over the cream Shop background, cream over tasting and pack
      const headerBandY = Math.min(72, vh * 0.1);
      const darkInk = shopTop <= headerBandY && packTop > headerBandY;
      setIsDarkHeaderInk((prev) => (prev === darkInk ? prev : darkInk));

      // Active chapter stop inside Unwrapped
      const containerTop = commonContainerRef.current?.getBoundingClientRect().top ?? 0;
      const scrolledInStage = -containerTop;
      const prog = programmaticChapterScrollRef.current;
      if (prog) {
        if (
          Math.abs(window.scrollY - prog.targetY) < 16 ||
          performance.now() > prog.expiresAt
        ) {
          programmaticChapterScrollRef.current = null;
        } else {
          return;
        }
      }

      const u = clamp((scrolledInStage - vh) / (1.6 * vh), 0, 1);
      const nearestStop = Math.round(u * 3);
      setActiveChapter((prev) => (prev === nearestStop ? prev : nearestStop));
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const getScrollContainerTop = useCallback(() => {
    return commonContainerRef.current?.getBoundingClientRect().top ?? 0;
  }, []);

  const getShopTopAndActiveImgRect = useCallback(() => {
    const shopTop = shopRef.current?.getBoundingClientRect().top ?? Infinity;
    const imgEl = activeCardImgRefs.current[activeFlavorIndexRef.current] ?? null;
    const imgRect = imgEl ? imgEl.getBoundingClientRect() : null;
    return { shopTop, imgRect };
  }, []);

  const handleStageHandOffChange = useCallback((hide: boolean) => {
    setHideActiveShopImage((prev) => (prev === hide ? prev : hide));
  }, []);

  const handleSelectSlotOffset = useCallback((offset: number) => {
    if (offset === 0) return;
    setTargetSlot((prev) => prev + offset);
  }, []);

  const scrollToDestination = useCallback(
    (section: SectionId) => {
      const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
      const containerTop =
        (commonContainerRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      const vh = window.innerHeight || 1;

      if (section === "flavors") {
        window.scrollTo({ top: containerTop, behavior });
      } else if (section === "unwrapped") {
        window.scrollTo({ top: containerTop + vh, behavior });
      } else if (section === "shop") {
        const shopEl = shopRef.current;
        if (shopEl) {
          const y = shopEl.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: y, behavior });
        }
      } else if (section === "mix-a-pack") {
        const packEl = packRef.current;
        if (packEl) {
          const y = packEl.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: y, behavior });
        }
      }
    },
    [reducedMotion]
  );

  const handleSelectChapter = useCallback(
    (chapterIndex: number) => {
      const containerTop =
        (commonContainerRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      const vh = window.innerHeight || 1;
      const targetY = containerTop + vh + (chapterIndex / 3) * (1.6 * vh);

      setActiveChapter(chapterIndex);
      if (reducedMotion) {
        window.scrollTo({ top: targetY, behavior: "auto" });
      } else {
        programmaticChapterScrollRef.current = {
          targetY,
          chapterIdx: chapterIndex,
          expiresAt: performance.now() + 1400,
        };
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [reducedMotion]
  );

  const updateCart = useCallback((updater: (prev: CartLine[]) => CartLine[]) => {
    setCartLines((prev) => {
      const next = updater(prev);
      saveCart(next);
      return next;
    });
  }, []);

  const handleAddSingle = useCallback(
    (flavor: FlavorRecord) => {
      updateCart((prev) => [
        ...prev,
        {
          id: createCartLineId(),
          label: flavor.name,
          priceCents: flavor.priceCents,
          kind: "single",
        },
      ]);
      setBasketOpen(true);
    },
    [updateCart]
  );

  const cancelActiveFlight = useCallback(() => {
    if (activeFlightRef.current) {
      activeFlightRef.current.cleanup();
      activeFlightRef.current = null;
    }
  }, []);

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) cancelActiveFlight();
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      cancelActiveFlight();
    };
  }, [cancelActiveFlight]);

  const launchBasketFlight = useCallback(
    (items: FlightSourceItem[]) => {
      cancelActiveFlight();
      const overlay = flightOverlayRef.current;
      if (!overlay || reducedMotion || document.hidden || items.length === 0) return;

      const nodes: HTMLImageElement[] = items.map((item) => {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.draggable = false;
        img.style.position = "fixed";
        img.style.top = "0";
        img.style.left = "0";
        img.style.width = `${item.rect.width}px`;
        img.style.height = `${item.rect.height}px`;
        img.style.objectFit = "contain";
        img.style.pointerEvents = "none";
        img.style.transformOrigin = "center center";
        img.style.willChange = "transform, opacity";
        img.style.transform = `translate3d(${item.rect.left}px, ${item.rect.top}px, 0)`;
        overlay.appendChild(img);
        return img;
      });

      const startTime = performance.now();
      const flight: ActiveFlight = {
        rafId: null,
        cleanup: () => {
          if (flight.rafId !== null) cancelAnimationFrame(flight.rafId);
          for (const n of nodes) n.remove();
        },
      };
      activeFlightRef.current = flight;

      const tick = (now: number) => {
        if (document.hidden || activeFlightRef.current !== flight) {
          flight.cleanup();
          if (activeFlightRef.current === flight) activeFlightRef.current = null;
          return;
        }

        const basketRect = basketButtonRef.current?.getBoundingClientRect();
        if (!basketRect) {
          flight.cleanup();
          activeFlightRef.current = null;
          return;
        }

        const tx = basketRect.left + basketRect.width * 0.5;
        const ty = basketRect.top + basketRect.height * 0.5;
        let allDone = true;

        for (let i = 0; i < items.length; i++) {
          const item = items[i]!;
          const node = nodes[i]!;
          const elapsed = now - startTime - i * 85;
          if (elapsed < 0) {
            allDone = false;
            continue;
          }

          const p = clamp(elapsed / 690, 0, 1);
          if (p < 1) allDone = false;

          const s = smoothstep(p);
          const sx = item.rect.left + item.rect.width * 0.5;
          const sy = item.rect.top + item.rect.height * 0.5;

          // Curved deviation from the direct path
          const arcX = (i - 1) * 44 * Math.sin(Math.PI * s);
          const arcY =
            -Math.min(115, Math.abs(sy - ty) * 0.16 + 44) * Math.sin(Math.PI * s);

          const cx = sx + (tx - sx) * s + arcX;
          const cy = sy + (ty - sy) * s + arcY;
          const scale = 1 - 0.95 * s;
          const alpha = p > 0.72 ? clamp((1 - p) / 0.28, 0, 1) : 1;

          node.style.transform = `translate3d(${cx - item.rect.width * 0.5}px, ${
            cy - item.rect.height * 0.5
          }px, 0) scale(${scale})`;
          node.style.opacity = `${alpha}`;
        }

        if (allDone) {
          flight.cleanup();
          activeFlightRef.current = null;
        } else {
          flight.rafId = requestAnimationFrame(tick);
        }
      };

      flight.rafId = requestAnimationFrame(tick);
    },
    [cancelActiveFlight, reducedMotion]
  );

  const handleAddPack = useCallback(
    (chosenFlavors: FlavorRecord[], flightItems: FlightSourceItem[]) => {
      // Record transaction before the animation completes
      updateCart((prev) => [
        ...prev,
        {
          id: createCartLineId(),
          label: chosenFlavors.map((f) => f.name).join(" + "),
          priceCents: PACK_PRICE_CENTS,
          kind: "pack",
        },
      ]);
      launchBasketFlight(flightItems);
    },
    [launchBasketFlight, updateCart]
  );

  const handleRemoveLine = useCallback(
    (id: string) => {
      updateCart((prev) => prev.filter((line) => line.id !== id));
    },
    [updateCart]
  );

  const handleCardLayoutChange = useCallback(() => {
    window.dispatchEvent(new CustomEvent("brisk-layout"));
  }, []);

  const activeFlavor = FLAVORS[activeFlavorIndex] ?? FLAVORS[0]!;

  return (
    <div className="relative min-h-[100svh] w-full">
      <Header
        activeSection={activeSection}
        isDarkInk={isDarkHeaderInk}
        cartCount={cartLines.length}
        reducedMotion={reducedMotion}
        onNavigate={scrollToDestination}
        onOpenBasket={() => setBasketOpen(true)}
        onOpenUpdates={() => setUpdatesOpen(true)}
        basketButtonRef={basketButtonRef}
      />

      <main>
        {/* Common relative container for Flavors, Unwrapped, and Shop with active flavor tone */}
        <div
          ref={commonContainerRef}
          className="relative w-full transition-colors duration-[550ms] ease-out"
          style={{ backgroundColor: activeFlavor.baseTone }}
        >
          <SharedStage
            activeFlavorIndex={activeFlavorIndex}
            targetSlot={targetSlot}
            activeChapter={activeChapter}
            reducedMotion={reducedMotion}
            isStageVisible={isStageVisible}
            onSelectSlotOffset={handleSelectSlotOffset}
            onExploreUnwrapped={() => scrollToDestination("unwrapped")}
            onSelectChapter={handleSelectChapter}
            getScrollContainerTop={getScrollContainerTop}
            getShopTopAndActiveImgRect={getShopTopAndActiveImgRect}
            onStageHandOffChange={handleStageHandOffChange}
          />

          {/* Destination 1: Flavors (100svh) */}
          <section
            id="flavors"
            aria-label="Flavors"
            className="relative h-[100svh] w-full pointer-events-none"
          />

          {/* Destination 2: Unwrapped (260svh total scroll distance) */}
          <section
            id="unwrapped"
            ref={unwrappedRef}
            aria-label="Unwrapped"
            className="relative h-[260svh] w-full pointer-events-none"
          />

          {/* Destination 3: Shop in normal flow */}
          <ShopSection
            activeFlavorIndex={activeFlavorIndex}
            hideActiveShopImage={hideActiveShopImage}
            reducedMotion={reducedMotion}
            sectionRef={shopRef}
            activeCardImgRefs={activeCardImgRefs}
            onAddSingle={handleAddSingle}
            onCardLayoutChange={handleCardLayoutChange}
          />
        </div>

        {/* Destination 4: Independent Mix a pack section */}
        <PackBuilderSection
          sectionRef={packRef}
          reducedMotion={reducedMotion}
          onAddPack={handleAddPack}
        />
      </main>

      {/* Full-viewport noninteractive overlay carrying only the short basket flight */}
      <div
        ref={flightOverlayRef}
        aria-hidden="true"
        className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
      />

      {/* Native dialogs in top layer */}
      <BasketDialog
        open={basketOpen}
        lines={cartLines}
        onClose={() => setBasketOpen(false)}
        onRemoveLine={handleRemoveLine}
        onExploreRange={() => scrollToDestination("shop")}
      />
      <UpdatesDialog
        open={updatesOpen}
        onClose={() => setUpdatesOpen(false)}
      />
    </div>
  );
}
