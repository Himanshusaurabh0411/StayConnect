"use client";

import * as React from "react";

interface Scroll3DHouseBackdropProps {
  opacityClass?: string;
}

/**
 * Ambient fixed 3D architectural house backdrop that smoothly translates, tilts,
 * and scales in 3D perspective as the user scrolls down the page.
 */
export function Scroll3DHouseBackdrop({
  opacityClass = "opacity-[0.18]",
}: Scroll3DHouseBackdropProps) {
  const houseRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const el = houseRef.current;
    if (!el || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      el.style.transform = "perspective(1200px) translate3d(0, 0px, 0) scale(1)";
      return;
    }

    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      if (!houseRef.current) return;
      const y = window.scrollY;
      const progress = Math.min(y / 900, 1);
      const translateY = -Math.min(y * 0.16, 180);
      const translateX = -progress * 36;
      const rotX = progress * 8;
      const rotY = -6 + progress * 14;
      const scale = 1 + progress * 0.12;
      houseRef.current.style.transform = `perspective(1200px) translate3d(${translateX}px, ${translateY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      <img
        ref={houseRef}
        src="/images/stayconnect-3d-house.jpg"
        alt=""
        className={`absolute right-[-6%] sm:right-[4%] bottom-[-4%] w-[360px] sm:w-[480px] lg:w-[600px] max-w-none object-contain mix-blend-multiply will-change-transform ${opacityClass}`}
        style={{
          transform: "perspective(1200px) translate3d(0, 0px, 0) rotateY(-6deg) scale(1)",
        }}
      />
    </div>
  );
}
