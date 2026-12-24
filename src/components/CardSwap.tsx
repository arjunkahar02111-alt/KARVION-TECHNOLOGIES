"use client";

import React, {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  ReactElement,
  ReactNode,
  RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import type gsapType from "gsap";

export interface CardSwapProps {
  width?: number | string;
  height?: number | string;
  cardDistance?: number;
  verticalDistance?: number;
  delay?: number;
  pauseOnHover?: boolean;
  onCardClick?: (idx: number) => void;
  onActiveChange?: (idx: number) => void;
  skewAmount?: number;
  easing?: "linear" | "elastic";
  children: ReactNode;
}

export interface CardSwapHandle {
  swapNext: () => void;
}

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  customClass?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(({ customClass, className, ...rest }, ref) => (
  <div
    ref={ref}
    {...rest}
    className={`absolute top-1/2 left-1/2 rounded-3xl border border-white/15 bg-[#101115] text-white shadow-2xl [transform-style:preserve-3d] [will-change:transform] [backface-visibility:hidden] ${customClass ?? ""} ${className ?? ""}`.trim()}
  />
));

Card.displayName = "Card";

type CardRef = RefObject<HTMLDivElement | null>;

interface Slot {
  x: number;
  y: number;
  z: number;
  zIndex: number;
}

const makeSlot = (i: number, distX: number, distY: number, total: number): Slot => ({
  x: i * distX,
  y: -i * distY,
  z: -i * distX * 1.5,
  zIndex: total - i,
});

const placeNow = (gsapLib: typeof gsapType, el: HTMLElement, slot: Slot, skew: number) =>
  gsapLib.set(el, {
    x: slot.x,
    y: slot.y,
    z: slot.z,
    xPercent: -50,
    yPercent: -50,
    skewY: skew,
    transformOrigin: "center center",
    zIndex: slot.zIndex,
    force3D: true,
  });

export const CardSwap = forwardRef<CardSwapHandle, CardSwapProps>(
  (
    {
      width = 460,
      height = 350,
      cardDistance = 42,
      verticalDistance = 44,
      delay = 4500,
      pauseOnHover = true,
      onCardClick,
      onActiveChange,
      skewAmount = 5,
      easing = "elastic",
      children,
    },
    ref
  ) => {
    const config = useMemo(
      () =>
        easing === "elastic"
          ? {
              ease: "elastic.out(0.6,0.9)",
              durDrop: 1.5,
              durMove: 1.4,
              durReturn: 1.4,
              promoteOverlap: 0.85,
              returnDelay: 0.06,
            }
          : {
              ease: "power1.inOut",
              durDrop: 0.75,
              durMove: 0.75,
              durReturn: 0.75,
              promoteOverlap: 0.45,
              returnDelay: 0.18,
            },
      [easing]
    );

    const childArr = useMemo(() => Children.toArray(children) as ReactElement<CardProps>[], [children]);
    const refs = useMemo<CardRef[]>(
      () => Array.from({ length: childArr.length }, () => React.createRef<HTMLDivElement>()),
      [childArr.length]
    );
    const order = useRef<number[]>(Array.from({ length: childArr.length }, (_, i) => i));
    const gsapRef = useRef<typeof gsapType | null>(null);
    const tlRef = useRef<ReturnType<typeof gsapType.timeline> | null>(null);
    const intervalRef = useRef<number>(0);
    const container = useRef<HTMLDivElement>(null);
    const onActiveChangeRef = useRef(onActiveChange);
    onActiveChangeRef.current = onActiveChange;

    const getEffectiveDistance = useCallback(
      () =>
        typeof window !== "undefined" && window.innerWidth < 640
          ? Math.min(cardDistance, 12)
          : cardDistance,
      [cardDistance]
    );

    const runSwap = useCallback(() => {
      const gsapLib = gsapRef.current;
      if (!gsapLib || order.current.length < 2) return;
      if (tlRef.current && tlRef.current.isActive()) return;
      const dist = getEffectiveDistance();
      const [front, ...rest] = order.current;
      const elFront = refs[front]?.current;
      if (!elFront) return;

      const tl = gsapLib.timeline();
      tlRef.current = tl;

      tl.to(elFront, {
        y: "+=440",
        duration: config.durDrop,
        ease: config.ease,
      });

      tl.addLabel("promote", `-=${config.durDrop * config.promoteOverlap}`);
      onActiveChangeRef.current?.(rest[0]);

      rest.forEach((idx, i) => {
        const el = refs[idx]?.current;
        if (!el) return;
        const slot = makeSlot(i, dist, verticalDistance, refs.length);
        tl.set(el, { zIndex: slot.zIndex }, "promote");
        tl.to(
          el,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,
            duration: config.durMove,
            ease: config.ease,
          },
          `promote+=${i * 0.12}`
        );
      });

      const backSlot = makeSlot(refs.length - 1, dist, verticalDistance, refs.length);
      tl.addLabel("return", `promote+=${config.durMove * config.returnDelay}`);
      tl.call(
        () => {
          gsapRef.current?.set(elFront, { zIndex: backSlot.zIndex });
        },
        undefined,
        "return"
      );

      tl.to(
        elFront,
        {
          x: backSlot.x,
          y: backSlot.y,
          z: backSlot.z,
          duration: config.durReturn,
          ease: config.ease,
        },
        "return"
      );

      tl.call(() => {
        order.current = [...rest, front];
      });
    }, [getEffectiveDistance, verticalDistance, config, refs]);

    useImperativeHandle(ref, () => ({ swapNext: runSwap }), [runSwap]);

    useEffect(() => {
      let disposed = false;
      order.current = Array.from({ length: childArr.length }, (_, i) => i);
      const total = refs.length;
      const node = container.current;
      if (!node) return;

      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const pause = () => {
        tlRef.current?.pause();
        window.clearInterval(intervalRef.current);
      };
      const resume = () => {
        tlRef.current?.play();
        if (!reduceMotion && delay > 0 && gsapRef.current) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = window.setInterval(runSwap, delay);
        }
      };

      const initGsap = async () => {
        if (gsapRef.current || disposed) return;
        const mod = await import("gsap");
        if (disposed) return;
        const gsapLib = mod.default;
        gsapRef.current = gsapLib;
        refs.forEach((r, i) => {
          if (r.current) {
            placeNow(gsapLib, r.current, makeSlot(i, getEffectiveDistance(), verticalDistance, total), skewAmount);
          }
        });
        if (!reduceMotion && delay > 0) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = window.setInterval(runSwap, delay);
        }
      };

      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            void initGsap();
            io.disconnect();
          }
        },
        { rootMargin: "200px" }
      );
      io.observe(node);

      if (pauseOnHover) {
        node.addEventListener("mouseenter", pause);
        node.addEventListener("mouseleave", resume);
      }

      return () => {
        disposed = true;
        io.disconnect();
        if (pauseOnHover) {
          node.removeEventListener("mouseenter", pause);
          node.removeEventListener("mouseleave", resume);
        }
        window.clearInterval(intervalRef.current);
        tlRef.current?.kill();
      };
    }, [getEffectiveDistance, verticalDistance, delay, pauseOnHover, skewAmount, childArr.length, refs, runSwap]);

    const rendered = childArr.map((child, i) =>
      isValidElement<CardProps>(child)
        ? cloneElement(child, {
            key: i,
            ref: refs[i],
            style: { width: "100%", maxWidth: width, height, ...(child.props.style ?? {}) },
            onClick: (e: React.MouseEvent<HTMLDivElement>) => {
              child.props.onClick?.(e);
              onCardClick?.(i);
            },
          } as CardProps & React.RefAttributes<HTMLDivElement>)
        : child
    );

    return (
      <div
        ref={container}
        className="relative w-full perspective-[1200px] transform-gpu select-none"
        style={{ maxWidth: width, height }}
      >
        <div className="absolute inset-0 [transform-style:preserve-3d]">{rendered}</div>
      </div>
    );
  }
);

CardSwap.displayName = "CardSwap";

export default CardSwap;
