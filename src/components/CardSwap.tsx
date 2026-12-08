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
import gsap from "gsap";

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

const placeNow = (el: HTMLElement, slot: Slot, skew: number) =>
  gsap.set(el, {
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
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const intervalRef = useRef<number>(0);
    const container = useRef<HTMLDivElement>(null);
    const onActiveChangeRef = useRef(onActiveChange);
    onActiveChangeRef.current = onActiveChange;

    const runSwap = useCallback(() => {
      if (order.current.length < 2) return;
      if (tlRef.current && tlRef.current.isActive()) return;
      const [front, ...rest] = order.current;
      const elFront = refs[front]?.current;
      if (!elFront) return;

      const tl = gsap.timeline();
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
        const slot = makeSlot(i, cardDistance, verticalDistance, refs.length);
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

      const backSlot = makeSlot(refs.length - 1, cardDistance, verticalDistance, refs.length);
      tl.addLabel("return", `promote+=${config.durMove * config.returnDelay}`);
      tl.call(
        () => {
          gsap.set(elFront, { zIndex: backSlot.zIndex });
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
    }, [cardDistance, verticalDistance, config, refs]);

    useImperativeHandle(ref, () => ({ swapNext: runSwap }), [runSwap]);

    useEffect(() => {
      order.current = Array.from({ length: childArr.length }, (_, i) => i);
      const total = refs.length;
      refs.forEach((r, i) => {
        if (r.current) {
          placeNow(r.current, makeSlot(i, cardDistance, verticalDistance, total), skewAmount);
        }
      });

      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!reduceMotion && delay > 0) {
        intervalRef.current = window.setInterval(runSwap, delay);
      }

      const node = container.current;
      const pause = () => {
        tlRef.current?.pause();
        window.clearInterval(intervalRef.current);
      };
      const resume = () => {
        tlRef.current?.play();
        if (!reduceMotion && delay > 0) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = window.setInterval(runSwap, delay);
        }
      };

      if (pauseOnHover && node) {
        node.addEventListener("mouseenter", pause);
        node.addEventListener("mouseleave", resume);
      }

      return () => {
        if (pauseOnHover && node) {
          node.removeEventListener("mouseenter", pause);
          node.removeEventListener("mouseleave", resume);
        }
        window.clearInterval(intervalRef.current);
        tlRef.current?.kill();
      };
    }, [cardDistance, verticalDistance, delay, pauseOnHover, skewAmount, childArr.length, refs, runSwap]);

    const rendered = childArr.map((child, i) =>
      isValidElement<CardProps>(child)
        ? cloneElement(child, {
            key: i,
            ref: refs[i],
            style: { width, height, ...(child.props.style ?? {}) },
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
        className="relative max-w-full perspective-[1200px] transform-gpu select-none"
        style={{ width, height }}
      >
        <div className="absolute inset-0 [transform-style:preserve-3d]">{rendered}</div>
      </div>
    );
  }
);

CardSwap.displayName = "CardSwap";

export default CardSwap;
