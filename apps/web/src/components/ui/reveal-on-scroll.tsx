"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface RevealOnScrollProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delayMs?: number;
  staggerIndex?: number;
  direction?: "up" | "none";
  threshold?: number;
  as?: React.ElementType;
}

export function RevealOnScroll({
  children,
  className,
  delayMs = 0,
  staggerIndex = 0,
  direction = "up",
  threshold = 0.15,
  as: Component = "div",
  style,
  ...props
}: RevealOnScrollProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", handleMediaChange);

    // If reduced motion is preferred, reveal immediately
    if (mediaQuery.matches) {
      setIsVisible(true);
      return () => mediaQuery.removeEventListener("change", handleMediaChange);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (ref.current) observer.unobserve(ref.current);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    const el = ref.current;
    if (el) {
      observer.observe(el);
    }

    return () => {
      if (el) observer.unobserve(el);
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, [threshold]);

  const totalDelay = delayMs + staggerIndex * 60; // 60ms stagger per item

  return (
    <Component
      ref={ref}
      className={cn(
        "transition-all duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:transform-none",
        reducedMotion
          ? "opacity-100 transform-none"
          : isVisible
          ? "opacity-100 translate-y-0"
          : direction === "up"
          ? "opacity-0 translate-y-[18px]"
          : "opacity-0",
        className
      )}
      style={{
        transitionDelay: reducedMotion ? "0ms" : `${totalDelay}ms`,
        willChange: isVisible ? "auto" : "transform, opacity",
        ...style,
      }}
      {...props}
    >
      {children}
    </Component>
  );
}
