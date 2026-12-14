"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  CHAPTERS,
  FLOATING_INGREDIENTS,
  FLAVORS,
  PARTICLE_ORIGIN,
  PARTICLE_PIECES,
  clamp,
  mediaUrl,
  smoothstep,
} from "@/lib/flavors";
import { ArrowLeftIcon, ArrowRightIcon, ChapterIcon } from "./Icons";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface SharedStageProps {
  activeFlavorIndex: number;
  targetSlot: number;
  activeChapter: number;
  reducedMotion: boolean;
  isStageVisible: boolean;
  onSelectSlotOffset: (offset: number) => void;
  onExploreUnwrapped: () => void;
  onSelectChapter: (chapterIndex: number) => void;
  getScrollContainerTop: () => number;
  getShopTopAndActiveImgRect: () => {
    shopTop: number;
    imgRect: DOMRect | null;
  };
  onStageHandOffChange: (hideShopImage: boolean) => void;
}

interface ChapterAnimState {
  startTime: number;
  duration: number;
  startAngle: number;
  targetAngle: number;
  spinDir: 1 | -1;
  active: boolean;
}

const SLOT_INDICES = Array.from({ length: 15 }, (_, i) => i);
const HALO_INSTANCES = [
  { rot: "0deg", delay: "0s" },
  { rot: "85deg", delay: "-4s" },
  { rot: "170deg", delay: "-8s" },
  { rot: "255deg", delay: "-12s" },
] as const;

export function SharedStage({
  activeFlavorIndex,
  targetSlot,
  activeChapter,
  reducedMotion,
  isStageVisible,
  onSelectSlotOffset,
  onExploreUnwrapped,
  onSelectChapter,
  getScrollContainerTop,
  getShopTopAndActiveImgRect,
  onStageHandOffChange,
}: SharedStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageInnerRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const barBoxRef = useRef<HTMLDivElement | null>(null);
  const barInnerRef = useRef<HTMLDivElement | null>(null);
  const barFrontImgRef = useRef<HTMLImageElement | null>(null);
  const barBackImgRef = useRef<HTMLImageElement | null>(null);
  const edgeLeftRef = useRef<HTMLDivElement | null>(null);
  const edgeRightRef = useRef<HTMLDivElement | null>(null);
  const particleRefs = useRef<(HTMLImageElement | null)[]>([]);
  const floatingGroupRef = useRef<HTMLDivElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const heroArrowsRef = useRef<HTMLDivElement | null>(null);
  const chapterOverlayRef = useRef<HTMLDivElement | null>(null);
  const chapterDarkenRef = useRef<HTMLDivElement | null>(null);

  // Mutable animation state inside refs to avoid React re-renders per animation frame
  const visualSlotRef = useRef<number>(targetSlot);
  const targetSlotRef = useRef<number>(targetSlot);
  const activeFlavorRef = useRef<number>(activeFlavorIndex);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const stageVisibleRef = useRef<boolean>(isStageVisible);
  const prevChapterRef = useRef<number>(activeChapter);
  const drawnChapterAngleRef = useRef<number>(CHAPTERS[activeChapter]?.addedRotationDeg ?? 0);
  const chapterAnimRef = useRef<ChapterAnimState>({
    startTime: 0,
    duration: 640,
    startAngle: 0,
    targetAngle: 0,
    spinDir: 1,
    active: false,
  });
  const currentFaceIsBareRef = useRef<boolean>(false);
  const handoffHiddenRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const docHiddenRef = useRef<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [docHidden, setDocHidden] = useState(false);
  const [heroInteractionMode, setHeroInteractionMode] = useState<"hero" | "unwrapped" | "shop">("hero");
  const modeRef = useRef<"hero" | "unwrapped" | "shop">("hero");

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    targetSlotRef.current = targetSlot;
    if (reducedMotionRef.current) {
      visualSlotRef.current = targetSlot;
    }
  }, [targetSlot]);

  useEffect(() => {
    activeFlavorRef.current = activeFlavorIndex;
    // Refresh face image src immediately when flavor changes
    const flavor = FLAVORS[activeFlavorIndex] ?? FLAVORS[0]!;
    const src = mediaUrl(currentFaceIsBareRef.current ? flavor.bareImage : flavor.wrappedImage);
    if (barFrontImgRef.current) barFrontImgRef.current.src = src;
    if (barBackImgRef.current) barBackImgRef.current.src = src;
  }, [activeFlavorIndex]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion) {
      visualSlotRef.current = targetSlotRef.current;
      chapterAnimRef.current.active = false;
      drawnChapterAngleRef.current = 0;
    }
  }, [reducedMotion]);

  useEffect(() => {
    stageVisibleRef.current = isStageVisible;
  }, [isStageVisible]);

  // Trigger chapter turn animation when activeChapter changes
  useEffect(() => {
    const prev = prevChapterRef.current;
    prevChapterRef.current = activeChapter;
    if (prev === activeChapter) return;

    const targetDeg = CHAPTERS[activeChapter]?.addedRotationDeg ?? 0;
    if (reducedMotionRef.current) {
      chapterAnimRef.current.active = false;
      drawnChapterAngleRef.current = 0;
      return;
    }

    const currentDeg = drawnChapterAngleRef.current;
    const delta = targetDeg - currentDeg;
    const absDelta = Math.abs(delta);
    const duration = absDelta <= 240 ? 640 : 870;
    chapterAnimRef.current = {
      startTime: performance.now(),
      duration,
      startAngle: currentDeg,
      targetAngle: targetDeg,
      spinDir: delta >= 0 ? 1 : -1,
      active: absDelta > 0.5,
    };
  }, [activeChapter]);

  const drawFrame = useCallback(
    (now: number): boolean => {
      const stage = stageRef.current;
      if (!stage) return false;

      const inner = stageInnerRef.current;
      const stageRect = inner ? inner.getBoundingClientRect() : stage.getBoundingClientRect();
      const W = inner?.clientWidth || stage.clientWidth || window.innerWidth;
      const H = inner?.clientHeight || stage.clientHeight || window.innerHeight;
      const isCompact = W <= 640;

      // 1. Advance visualSlot exponentially with 118ms time constant
      const dt =
        lastFrameTimeRef.current !== null ? Math.min(64, now - lastFrameTimeRef.current) : 16;
      lastFrameTimeRef.current = now;

      const slotTarget = targetSlotRef.current;
      let visualSlot = visualSlotRef.current;
      if (reducedMotionRef.current) {
        visualSlot = slotTarget;
      } else {
        const diff = slotTarget - visualSlot;
        if (Math.abs(diff) < 0.0005) {
          visualSlot = slotTarget;
        } else {
          visualSlot += diff * (1 - Math.exp(-dt / 118));
        }
      }
      visualSlotRef.current = visualSlot;
      const carouselMoving = Math.abs(slotTarget - visualSlot) >= 0.0005;

      // 2. Compute scroll travel & Shop hand-off
      const containerTop = getScrollContainerTop();
      const scrolledInStage = Math.max(0, -containerTop);
      const travel = clamp(scrolledInStage / Math.max(1, H), 0, 1);
      const tEntry = smoothstep(travel);

      const { shopTop, imgRect } = getShopTopAndActiveImgRect();
      let handoff = 0;
      if (imgRect && shopTop < H) {
        const cy = imgRect.top + imgRect.height * 0.5;
        const denom = Math.max(0.45 * H, cy - shopTop + 0.23 * H);
        handoff = clamp((H - shopTop) / denom, 0, 1);
      } else if (shopTop <= 0) {
        handoff = 1;
      }
      const tHandoff = smoothstep(handoff);

      // Update interaction mode for hero vs unwrapped vs shop
      const nextMode: "hero" | "unwrapped" | "shop" =
        travel < 0.45 ? "hero" : handoff < 0.35 ? "unwrapped" : "shop";
      if (modeRef.current !== nextMode) {
        modeRef.current = nextMode;
        setHeroInteractionMode(nextMode);
      }

      // 3. Position 15-slot carousel items (with neighbor fade/lift during entry)
      const activeIdxMod = ((Math.round(slotTarget) % 5) + 5) % 5;
      const centerSlotIndex = ((Math.round(slotTarget) % 15) + 15) % 15;
      const openingCenterH = isCompact
        ? Math.min(0.34 * H, 0.94 * W)
        : Math.min(0.468 * H, 0.32 * W);
      const slotSpacing = isCompact ? 0.29 * W : 0.148 * W;
      const slotRotPerStep = isCompact ? 4.2 : 4.8;

      for (let i = 0; i < 15; i++) {
        const el = slotRefs.current[i];
        if (!el) continue;

        const isCenterItem = i === centerSlotIndex;
        el.dataset.positioned = "1";
        // Hide the center slot from the static carousel once travel begins, since barBoxRef carries the shared bar
        if (isCenterItem && travel > 0.002) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          el.style.visibility = "hidden";
          continue;
        }

        const rawDiff = i - visualSlot;
        const d = (((rawDiff % 15) + 22.5) % 15) - 7.5;
        const a = Math.abs(d);

        const x = 0.5 * W + (slotSpacing * d) / (1 + 0.074 * Math.max(0, a - 1));
        const yBase = H * (0.412 + 0.026 * Math.min(3, a));
        const yLift = isCenterItem ? 0 : -0.85 * H * tEntry;
        const y = yBase + yLift;

        const itemH =
          openingCenterH / (1 + 0.24 * Math.min(a, 1) + 0.12 * Math.max(0, a - 1));
        const itemW = (itemH * 216) / 464;
        const rot = slotRotPerStep * d;
        const scaleX = Math.max(0.64, 1 - 0.08 * a);

        const slotFade = clamp(1 - Math.max(0, a - 2.6) / 1.4, 0, 1);
        const entryFade = isCenterItem ? 1 : clamp(1 - tEntry * 1.35, 0, 1);
        const opacity = slotFade * entryFade;

        el.style.width = `${itemW}px`;
        el.style.height = `${itemH}px`;
        el.style.zIndex = `${Math.round(100 - a * 10)}`;
        el.style.opacity = `${opacity}`;
        el.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = opacity > 0.15 && travel < 0.45 ? "auto" : "none";
        el.style.transform = `translate3d(${x - itemW * 0.5}px, ${y - itemH * 0.5}px, 0) rotate(${rot}deg) scaleX(${scaleX})`;
      }

      // 4. Shared 3D bar interpolation (Opening -> Unwrapped -> Shop landing)
      const activeFlavor = FLAVORS[activeFlavorRef.current] ?? FLAVORS[0]!;
      const barBox = barBoxRef.current;
      const barInner = barInnerRef.current;

      // Chapter spin evaluation
      let chapterAnimating = false;
      const chAnim = chapterAnimRef.current;
      let chapterAngle = drawnChapterAngleRef.current;
      let particleProgress = -1;

      if (chAnim.active && !reducedMotionRef.current && stageVisibleRef.current) {
        const elapsed = now - chAnim.startTime;
        const p = clamp(elapsed / chAnim.duration, 0, 1);
        const s = smoothstep(p);
        chapterAngle = chAnim.startAngle + (chAnim.targetAngle - chAnim.startAngle) * s;
        drawnChapterAngleRef.current = chapterAngle;
        particleProgress = p;
        if (p < 1) {
          chapterAnimating = true;
        } else {
          chAnim.active = false;
          drawnChapterAngleRef.current = chAnim.targetAngle;
          chapterAngle = chAnim.targetAngle;
          particleProgress = -1;
        }
      } else if (!chAnim.active) {
        chapterAngle = reducedMotionRef.current
          ? 0
          : (CHAPTERS[prevChapterRef.current]?.addedRotationDeg ?? 0);
        drawnChapterAngleRef.current = chapterAngle;
      }

      if (barBox && barInner) {
        if (travel <= 0.002) {
          barBox.style.opacity = "0";
          barBox.style.visibility = "hidden";
        } else {
          const unwrapX = isCompact ? 0.57 * W : 0.566 * W;
          const unwrapY = isCompact ? 0.465 * H : 0.512 * H;
          const unwrapH = isCompact
            ? Math.min(0.54 * H, 1.12 * W)
            : Math.min(0.76 * H, 0.56 * W);

          // Opening center position
          const openX = 0.5 * W;
          const openY = 0.412 * H;

          // First stage: Opening -> Unwrapped
          let curX = openX + (unwrapX - openX) * tEntry;
          let curY = openY + (unwrapY - openY) * tEntry;
          let curH = openingCenterH + (unwrapH - openingCenterH) * tEntry;
          let curTilt = 14 * tEntry;

          // Second stage: Unwrapped -> Shop card destination
          if (handoff > 0 && imgRect) {
            const destX = imgRect.left - stageRect.left + imgRect.width * 0.5;
            const destY = imgRect.top - stageRect.top + imgRect.height * 0.5;
            const destH = imgRect.height;

            curX = curX + (destX - curX) * tHandoff;
            curY = curY + (destY - curY) * tHandoff;
            curH = curH + (destH - curH) * tHandoff;
            curTilt = curTilt * (1 - tHandoff);
          }

          const curW = (curH * 216) / 464;
          const hideStageCopy = reducedMotionRef.current
            ? handoff >= 0.5
            : handoff >= 0.999;
          const shouldHideShop =
            !reducedMotionRef.current && handoff > 0 && !hideStageCopy;

          if (handoffHiddenRef.current !== shouldHideShop) {
            handoffHiddenRef.current = shouldHideShop;
            onStageHandOffChange(shouldHideShop);
          }

          barBox.style.width = `${curW}px`;
          barBox.style.height = `${curH}px`;
          barBox.style.transform = `translate3d(${curX - curW * 0.5}px, ${curY - curH * 0.5}px, 0) rotate(${curTilt}deg)`;
          barBox.style.opacity = hideStageCopy ? "0" : "1";
          barBox.style.visibility = hideStageCopy ? "hidden" : "visible";

          // Compute 3D Y rotation and wrapped/bare face swap
          const entryY = reducedMotionRef.current ? (travel >= 0.5 ? 180 : 0) : 180 * tEntry;
          const handoffY = reducedMotionRef.current ? (tHandoff >= 0.5 ? 180 : 0) : 180 * tHandoff;
          const totalY = entryY + chapterAngle - handoffY;

          barInner.style.transform = `rotateY(${totalY}deg)`;

          // Determine wrapped vs bare face state
          let shouldBeBare: boolean;
          if (handoff > 0) {
            // Inverse surface change at half-turn returning to wrapped
            shouldBeBare = tHandoff < 0.5;
          } else if (travel >= 1) {
            // Between entrance and shop hand-off, keep bare bar on both faces
            shouldBeBare = true;
          } else {
            shouldBeBare = tEntry >= 0.5;
          }

          if (currentFaceIsBareRef.current !== shouldBeBare) {
            currentFaceIsBareRef.current = shouldBeBare;
            const nextSrc = mediaUrl(
              shouldBeBare ? activeFlavor.bareImage : activeFlavor.wrappedImage
            );
            if (barFrontImgRef.current) barFrontImgRef.current.src = nextSrc;
            if (barBackImgRef.current) barBackImgRef.current.src = nextSrc;
          }

          // Edge visibility peaks near edge-on (90deg / 270deg)
          const radY = (totalY * Math.PI) / 180;
          const edgeAlpha = Math.pow(Math.abs(Math.sin(radY)), 1.6);
          if (edgeLeftRef.current) edgeLeftRef.current.style.opacity = `${edgeAlpha}`;
          if (edgeRightRef.current) edgeRightRef.current.style.opacity = `${edgeAlpha}`;
        }
      }

      // 5. Floating decorative ingredients & Hero UI fade out during entry
      const heroFade = clamp(1 - tEntry * 1.8, 0, 1);
      if (floatingGroupRef.current) {
        floatingGroupRef.current.style.opacity = `${heroFade}`;
        floatingGroupRef.current.style.visibility = heroFade <= 0.01 ? "hidden" : "visible";
      }
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = `${heroFade}`;
        heroOverlayRef.current.style.visibility = heroFade <= 0.01 ? "hidden" : "visible";
      }
      if (heroArrowsRef.current) {
        heroArrowsRef.current.style.opacity = `${heroFade}`;
        heroArrowsRef.current.style.visibility = heroFade <= 0.01 ? "hidden" : "visible";
      }

      // 6. Unwrapped UI overlay fade in during entry & fade out during hand-off
      const unwrappedIn = clamp((tEntry - 0.55) / 0.45, 0, 1);
      const unwrappedOut = clamp(1 - tHandoff * 2.2, 0, 1);
      const unwrappedOpacity = unwrappedIn * unwrappedOut;
      if (chapterOverlayRef.current) {
        chapterOverlayRef.current.style.opacity = `${unwrappedOpacity}`;
        chapterOverlayRef.current.style.visibility =
          unwrappedOpacity <= 0.01 ? "hidden" : "visible";
      }
      if (chapterDarkenRef.current) {
        const ch4Darken =
          prevChapterRef.current === 3 ? unwrappedOpacity * 0.24 : 0;
        chapterDarkenRef.current.style.opacity = `${ch4Darken}`;
      }

      // 7. Particle sprite burst during visible chapter turn
      const particleScale = isCompact
        ? Math.min(H / 540, W / 820, W / 540)
        : Math.min(H / 540, W / 820);
      const spinDir = chAnim.spinDir;

      for (let i = 0; i < PARTICLE_PIECES.length; i++) {
        const el = particleRefs.current[i];
        const piece = PARTICLE_PIECES[i]!;
        if (!el) continue;

        if (
          particleProgress < piece.releaseProgress ||
          particleProgress < 0 ||
          reducedMotionRef.current ||
          !stageVisibleRef.current ||
          handoff > 0.2
        ) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          continue;
        }

        const p = particleProgress;
        let px: number;
        let py: number;
        const ox = PARTICLE_ORIGIN.x;
        const oy = PARTICLE_ORIGIN.y;

        if (p < 0.42) {
          const u = clamp((p - piece.releaseProgress) / (0.42 - piece.releaseProgress), 0, 1);
          const mag = Math.pow(u, 1.24);
          const angle = -0.62 * (1 - u);
          const dx = piece.x1 - ox;
          const dy = piece.y1 - oy;
          const rx = dx * Math.cos(angle) - dy * Math.sin(angle);
          const ry = dx * Math.sin(angle) + dy * Math.cos(angle);
          px = ox + rx * mag;
          py = oy + ry * mag;
        } else {
          const v = (p - 0.42) / (0.67 - 0.42);
          px = piece.x1 + (piece.x2 - piece.x1) * v;
          py = piece.y1 + (piece.y2 - piece.y1) * v;
        }

        const finalX = ox + (px - ox) * spinDir;
        const finalY = py;

        const screenX = 0.5 * W + (finalX - 480) * particleScale;
        const screenY = 0.5 * H + (finalY - 270) * particleScale;
        const pieceW = piece.widthUnit * particleScale;

        const fadeIn = clamp((p - piece.releaseProgress) / 0.06, 0, 1);
        const fadeOut = clamp((1 - p) / 0.22, 0, 1);
        const alpha = fadeIn * fadeOut;

        el.style.width = `${pieceW}px`;
        el.style.height = `${pieceW}px`;
        el.style.zIndex = finalY > oy ? "35" : "15";
        el.style.opacity = `${alpha}`;
        el.style.visibility = alpha <= 0.01 ? "hidden" : "visible";
        el.style.transform = `translate3d(${screenX - pieceW * 0.5}px, ${screenY - pieceW * 0.5}px, 0) rotate(${(p - piece.releaseProgress) * 140 * spinDir}deg)`;
      }

      return carouselMoving || chapterAnimating;
    },
    [getScrollContainerTop, getShopTopAndActiveImgRect, onStageHandOffChange]
  );

  const scheduleDraw = useCallback(() => {
    if (rafIdRef.current !== null) return;
    const step = (now: number) => {
      rafIdRef.current = null;
      const needsMore = drawFrame(now);
      if (needsMore) {
        rafIdRef.current = requestAnimationFrame(step);
      } else {
        lastFrameTimeRef.current = null;
      }
    };
    rafIdRef.current = requestAnimationFrame(step);
  }, [drawFrame]);

  // Position stage synchronously on client mount before paint to prevent SSR flash
  useIsomorphicLayoutEffect(() => {
    drawFrame(performance.now());
  }, [drawFrame]);

  // Redraw on state changes, scroll, resize, and fonts load
  useEffect(() => {
    scheduleDraw();
  }, [activeFlavorIndex, targetSlot, activeChapter, reducedMotion, isStageVisible, scheduleDraw]);

  useEffect(() => {
    const onScrollOrResize = () => scheduleDraw();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("brisk-layout", onScrollOrResize);

    const ro = stageRef.current ? new ResizeObserver(() => scheduleDraw()) : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    if (ro && stageInnerRef.current) ro.observe(stageInnerRef.current);

    const onVisibility = () => {
      const hidden = document.hidden;
      docHiddenRef.current = hidden;
      setDocHidden(hidden);
      if (!hidden) scheduleDraw();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("brisk-layout", onScrollOrResize);
      document.removeEventListener("visibilitychange", onVisibility);
      ro?.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastFrameTimeRef.current = null;
    };
  }, [scheduleDraw]);

  const activeFlavor = FLAVORS[activeFlavorIndex] ?? FLAVORS[0]!;
  const currentChapter = CHAPTERS[activeChapter] ?? CHAPTERS[0]!;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      onSelectSlotOffset(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      onSelectSlotOffset(-1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (heroInteractionMode !== "hero" || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || heroInteractionMode !== "hero" || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) >= 1.4 * Math.abs(dy)) {
      onSelectSlotOffset(dx < 0 ? 1 : -1);
    }
  };

  const haloPaused = !isStageVisible || docHidden;

  return (
    <>
      {/* Plane A (z-0): Sticky backdrop, rings, static floating ingredients, hero text, and unwrapped UI (covered by Shop z-10) */}
      <div
        ref={stageRef}
        className={`sticky top-0 h-[100svh] mb-[-100svh] w-full overflow-hidden select-none z-0 pointer-events-none ${
          haloPaused ? "halo-paused" : ""
        }`}
      >
      {/* Layer 1: Backing tone, restrained radial light, moving halo crests + 0.38 tint */}
      <div
        className="absolute inset-0 transition-colors duration-[550ms] ease-out"
        style={{ backgroundColor: activeFlavor.baseTone }}
      >
        {/* Restrained radial light centered at 50% x, 41% y */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 41%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 34%, rgba(8,14,11,0.34) 76%, rgba(6,10,8,0.52) 100%)",
          }}
        />

        {/* Moving crests and tint together in their own absolute layer */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {HALO_INSTANCES.map((inst, idx) => (
            <img
              key={idx}
              src={mediaUrl("halo-wave.webp")}
              alt=""
              decoding="async"
              className="halo-ring max-w-none"
              style={
                {
                  "--halo-rot": inst.rot,
                  "--halo-delay": inst.delay,
                } as React.CSSProperties
              }
            />
          ))}
          <img
            src={mediaUrl("halo-wave.webp")}
            alt=""
            decoding="async"
            className="halo-static-ring max-w-none"
          />
          <div
            className="absolute inset-0 transition-colors duration-[550ms] ease-out"
            style={{ backgroundColor: activeFlavor.baseTone, opacity: 0.38 }}
          />
        </div>

        {/* Slight darkening in Chapter 4 */}
        <div
          ref={chapterDarkenRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#0A100E] transition-opacity duration-300"
          style={{ opacity: 0 }}
        />
      </div>

      {/* Centered max-width 1220px container for foreground Plane A elements */}
      <div className="relative w-full h-full max-w-[1220px] mx-auto">
      {/* Layer 2: Static floating ingredients above backdrop */}
      <div
        ref={floatingGroupRef}
        aria-hidden="true"
        className="absolute inset-0 z-10 pointer-events-none"
      >
        {FLOATING_INGREDIENTS.map((ing) => (
          <div
            key={ing.id}
            className="absolute"
            style={{
              width: `${ing.widthPct}%`,
              minWidth: "34px",
              ...ing.stylePos,
            }}
          >
            <img
              src={mediaUrl(ing.image)}
              alt=""
              className="w-full h-auto object-contain floating-ingredient-drift drop-shadow-[0_12px_20px_rgba(0,0,0,0.28)]"
              style={{
                animationDuration: ing.driftDuration,
                animationDelay: ing.driftDelay,
              }}
            />
          </div>
        ))}
      </div>

      {/* Layer 3a: Outlined Chapter Number behind bar in Unwrapped */}
      <div
        ref={chapterOverlayRef}
        className="absolute inset-0 z-20 pointer-events-none"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        {/* Outlined number behind bar at x 57%, y 50%, sized min(26vw, 53svh) */}
        <div
          aria-hidden="true"
          className="font-display absolute left-[57%] top-[50%] -translate-x-1/2 -translate-y-1/2 leading-none tracking-[-0.04em] text-transparent select-none"
          style={{
            fontSize: "min(26vw, 317px, 53svh)",
            WebkitTextStroke: "1.6px rgba(245, 239, 226, 0.34)",
          }}
        >
          {currentChapter.number}
        </div>

        {/* Chapter heading: left 7.5% top 33% on desktop; lower-left on compact */}
        <div
          key={currentChapter.number}
          className="animate-chapter-title absolute left-[18px] bottom-[15%] sm:bottom-auto sm:left-[7.5%] sm:top-[33%] text-[#F5EFE2] font-display uppercase leading-[0.94] tracking-[-0.04em] text-[8.8vw] sm:text-[min(5.55vw,68px,10svh)]"
        >
          <div>{currentChapter.line1}</div>
          <div>{currentChapter.line2}</div>
        </div>

        {/* Right-side stacked circular outline icon buttons + protein label */}
        <div
          className={`absolute right-[16px] sm:right-[min(4.2vw,51px)] top-1/2 -translate-y-1/2 flex flex-col items-center gap-2.5 sm:gap-3 ${
            heroInteractionMode === "unwrapped" ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="flex flex-col gap-2.5 sm:gap-3" role="group" aria-label="Unwrapped chapters">
            {CHAPTERS.map((ch) => {
              const isActive = ch.index === activeChapter;
              return (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => onSelectChapter(ch.index)}
                  aria-label={`Chapter ${ch.number}: ${ch.line1} ${ch.line2}`}
                  aria-pressed={isActive}
                  className="w-[41px] h-[41px] sm:w-[46px] sm:h-[46px] rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer"
                  style={{
                    backgroundColor: isActive ? "#F5EFE2" : "transparent",
                    color: isActive ? "#17201C" : "#F5EFE2",
                    border: "1.5px solid rgba(245, 239, 226, 0.72)",
                  }}
                >
                  <ChapterIcon icon={ch.icon} className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" />
                </button>
              );
            })}
          </div>
          <div className="hidden sm:flex flex-col items-center text-center mt-2 text-[#F5EFE2]/90 tracking-[0.06em] leading-[1.2] text-[10px] font-semibold uppercase">
            <span>14 G PROTEIN</span>
            <span className="opacity-70">PER BAR</span>
          </div>
        </div>
      </div>

      {/* Hero Title & Outlined Index (in Plane A behind Shop) */}
      <div
        ref={heroOverlayRef}
        className="absolute inset-0 z-20 pointer-events-none"
      >
        {/* Large uppercase flavor name near bottom center */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[16%] sm:bottom-[9.8%] w-[min(92vw,1122px)] text-center pointer-events-none">
          <h1
            key={activeFlavor.id}
            className="animate-hero-name font-display uppercase text-[#F5EFE2] leading-[1] tracking-[-0.045em] whitespace-nowrap"
            style={{
              fontSize: activeFlavor.isLongName
                ? "min(8.2vw, 9svh)"
                : "min(9.4vw, 11svh)",
            }}
          >
            <span className="hidden sm:inline" style={{ fontSize: activeFlavor.isLongName ? "min(5.1vw, 62px, 9svh)" : "min(6vw, 73px, 11svh)" }}>
              {activeFlavor.name}
            </span>
            <span className="sm:hidden">
              {activeFlavor.name}
            </span>
          </h1>
        </div>

        {/* Outlined zero-padded index near lower right */}
        <div
          aria-hidden="true"
          className="font-display absolute right-[6.5%] bottom-[6.4%] leading-none tracking-[-0.04em] text-transparent select-none"
          style={{
            fontSize: "min(12vw, 146px, 22svh)",
            WebkitTextStroke: "1.3px #F5EFE2",
          }}
        >
          {activeFlavor.paddedIndex}
        </div>
      </div>
      </div>
      </div>

      {/* Plane B (z-20): Foreground sticky products, hero controls, and traveling ingredients above Shop z-10 */}
      <div className="sticky top-0 h-[100svh] mb-[-100svh] w-full overflow-hidden select-none z-20 pointer-events-none">
      <div ref={stageInnerRef} className="relative w-full h-full max-w-[1220px] mx-auto">
      {/* Layer 3b: 15-slot Opening Carousel (hero touch & keyboard surface) */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Flavor lineup"
        tabIndex={heroInteractionMode === "hero" ? 0 : -1}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`absolute inset-0 z-20 touch-pan-y ${
          heroInteractionMode === "hero" ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {SLOT_INDICES.map((slotIdx) => {
          const flavor = FLAVORS[slotIdx % 5]!;
          const centerSlotIdx = ((Math.round(targetSlot) % 15) + 15) % 15;
          const isCenter = slotIdx === centerSlotIdx;
          const signedOffset = (((slotIdx - targetSlot) % 15) + 22.5) % 15 - 7.5;
          const imgKey = `slot-${flavor.id}`;

          return (
            <button
              key={slotIdx}
              ref={(el) => {
                slotRefs.current[slotIdx] = el;
              }}
              type="button"
              aria-label={isCenter ? `Explore ${flavor.name}` : `Select ${flavor.name}`}
              onClick={() => {
                if (isCenter) {
                  onExploreUnwrapped();
                } else {
                  onSelectSlotOffset(Math.round(signedOffset));
                }
              }}
              className={`carousel-slot ${
                slotIdx === 0 ? "carousel-slot-center-init " : ""
              }absolute top-0 left-0 cursor-pointer flex items-center justify-center rounded-[18px]`}
              style={{
                willChange: "transform, opacity",
              }}
            >
              {failedImages[imgKey] ? (
                <span className="w-full h-full rounded-[16px] border border-[#F5EFE2]/40 bg-[#17201C]/70 text-[#F5EFE2] flex items-center justify-center p-2 text-center font-display text-xs uppercase">
                  {flavor.name}
                </span>
              ) : (
                <img
                  src={mediaUrl(flavor.wrappedImage)}
                  alt={flavor.name}
                  draggable={false}
                  onError={() => setFailedImages((p) => ({ ...p, [imgKey]: true }))}
                  className="w-full h-full object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.42)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Layer 3c: Shared 3D Physical Bar (Unwrapped & Shop Landing Hand-off) */}
      <div
        ref={barBoxRef}
        aria-hidden="true"
        className="absolute top-0 left-0 z-25 pointer-events-none"
        style={{
          perspective: "900px",
          opacity: 0,
          visibility: "hidden",
          willChange: "transform, opacity",
        }}
      >
        <div
          ref={barInnerRef}
          className="relative w-full h-full"
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
        >
          {/* Front Face */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(6px)",
            }}
          >
            <img
              ref={barFrontImgRef}
              src={mediaUrl(activeFlavor.wrappedImage)}
              alt=""
              draggable={false}
              className="w-full h-full object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.45)]"
            />
          </div>

          {/* Back Face */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(6px)",
            }}
          >
            <img
              ref={barBackImgRef}
              src={mediaUrl(activeFlavor.wrappedImage)}
              alt=""
              draggable={false}
              className="w-full h-full object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.45)]"
            />
          </div>

          {/* Thin physical side edges visible near 90° edge-on */}
          <div
            ref={edgeLeftRef}
            className="absolute top-[4%] bottom-[4%] left-[14%] w-[12px] rounded-full bg-gradient-to-b from-[#3E271E] via-[#261611] to-[#170D0A]"
            style={{
              transform: "translateX(-50%) rotateY(90deg)",
              opacity: 0,
            }}
          />
          <div
            ref={edgeRightRef}
            className="absolute top-[4%] bottom-[4%] right-[14%] w-[12px] rounded-full bg-gradient-to-b from-[#3E271E] via-[#261611] to-[#170D0A]"
            style={{
              transform: "translateX(50%) rotateY(-90deg)",
              opacity: 0,
            }}
          />
        </div>
      </div>

      {/* Layer 3d: 19 Chapter-Turn Traveling Ingredient Sprites */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {PARTICLE_PIECES.map((piece, idx) => (
          <img
            key={piece.index}
            ref={(el) => {
              particleRefs.current[idx] = el;
            }}
            src={mediaUrl(piece.image)}
            alt=""
            draggable={false}
            className="absolute top-0 left-0 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.3)]"
            style={{
              opacity: 0,
              visibility: "hidden",
              willChange: "transform, opacity",
            }}
          />
        ))}
      </div>

      {/* Two circular arrows underneath */}
      <div
        ref={heroArrowsRef}
        className={`absolute left-1/2 -translate-x-1/2 bottom-[27%] sm:bottom-[24.8%] z-30 flex items-center gap-[6px] ${
          heroInteractionMode === "hero" ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectSlotOffset(-1)}
          aria-label="Previous flavor"
          style={{ width: "clamp(40px, 3.2vw, 42px)", height: "clamp(40px, 3.2vw, 42px)" }}
          className="rounded-full border border-[#F5EFE2]/80 text-[#F5EFE2] flex items-center justify-center transition-transform active:scale-95 hover:bg-[#F5EFE2]/12 cursor-pointer"
        >
          <ArrowLeftIcon className="w-[18px] h-[18px]" />
        </button>
        <button
          type="button"
          onClick={() => onSelectSlotOffset(1)}
          aria-label="Next flavor"
          style={{ width: "clamp(40px, 3.2vw, 42px)", height: "clamp(40px, 3.2vw, 42px)" }}
          className="rounded-full bg-[#F5EFE2] text-[#17201C] flex items-center justify-center transition-transform active:scale-95 hover:bg-white cursor-pointer shadow-sm"
        >
          <ArrowRightIcon className="w-[18px] h-[18px]" />
        </button>
      </div>
      </div>
      </div>
    </>
  );
}
