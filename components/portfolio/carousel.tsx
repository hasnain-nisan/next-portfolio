"use client";
import { Children, useEffect, useRef, useState } from "react";

export function ContentCarousel({
  children,
  label,
  experience = false,
}: {
  children: React.ReactNode;
  label: string;
  experience?: boolean;
}) {
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(1);
  const start = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!experience) return;
    const tablet = window.matchMedia("(min-width: 768px)"),
      desktop = window.matchMedia("(min-width: 1150px)");
    const update = () => setVisible(desktop.matches ? 3 : tablet.matches ? 2 : 1);
    update();
    tablet.addEventListener("change", update);
    desktop.addEventListener("change", update);
    return () => {
      tablet.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
    };
  }, [experience]);
  const max = Math.max(0, slides.length - visible),
    active = Math.min(index, max);
  function move(direction: number) {
    setIndex(Math.max(0, Math.min(max, active + direction)));
  }
  return (
    <div
      className={`original-carousel ${experience ? "original-experience-carousel" : "original-project-carousel"}`}
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
    >
      <div
        className="original-carousel-window"
        tabIndex={0}
        aria-label={`${label}, use arrow keys or swipe to browse`}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as Element).closest("a,button,input,textarea"))
            return;
          start.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (start.current !== null) {
            const delta = start.current.x - event.clientX;
            if (Math.abs(delta) > 40 && Math.abs(delta) > Math.abs(start.current.y - event.clientY))
              move(delta > 0 ? 1 : -1);
            start.current = null;
          }
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div
          className="original-carousel-track"
          style={{ transform: `translateX(calc(-${active} * ((100% + 50px) / ${visible})))` }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              className="original-slide"
              inert={i < active || i >= active + visible}
              aria-hidden={i < active || i >= active + visible || undefined}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {max > 0 && (
        <>
          <button
            className="original-carousel-prev"
            onClick={() => move(-1)}
            disabled={active === 0}
            aria-label={`Previous ${label}`}
          >
            <svg viewBox="0 0 27 44" fill="none" aria-hidden="true">
              <path d="M24 1 3 22l21 21" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <button
            className="original-carousel-next"
            onClick={() => move(1)}
            disabled={active === max}
            aria-label={`Next ${label}`}
          >
            <svg viewBox="0 0 27 44" fill="none" aria-hidden="true">
              <path d="m3 1 21 21L3 43" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          {experience && (
            <div className="original-carousel-dots">
              {Array.from({ length: max + 1 }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${label} ${i + 1}`}
                  aria-current={i === active ? "true" : undefined}
                >
                  <span />
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {label}: {active + 1}–{Math.min(active + visible, slides.length)} of {slides.length}
      </span>
    </div>
  );
}
