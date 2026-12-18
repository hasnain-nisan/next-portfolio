"use client";
import { Children, useEffect, useRef, useState, type CSSProperties } from "react";

export function ContentCarousel({
  children,
  label,
  experience = false,
  cards = false,
}: {
  children: React.ReactNode;
  label: string;
  experience?: boolean;
  cards?: boolean;
}) {
  const slides = Children.toArray(children);
  const grouped = experience || cards;
  const [visible, setVisible] = useState(1);
  const [index, setIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const indexRef = useRef(0);
  const drag = useRef<{ x: number; pointerId: number } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    if (!grouped) return;
    const tablet = window.matchMedia("(min-width: 768px)");
    const laptop = window.matchMedia("(min-width: 1024px)");
    const large = window.matchMedia("(min-width: 1440px)");
    const update = () =>
      setVisible(large.matches ? 4 : laptop.matches ? 3 : tablet.matches ? 2 : 1);
    const breakpoints = [tablet, laptop, large];
    update();
    breakpoints.forEach((query) => query.addEventListener("change", update));
    return () => breakpoints.forEach((query) => query.removeEventListener("change", update));
  }, [grouped]);

  const shown = Math.max(1, Math.min(visible, slides.length));
  const slots = grouped ? visible : 1;
  const max = Math.max(0, slides.length - shown);
  const active = Math.min(index, max);

  useEffect(() => {
    const next = Math.min(indexRef.current, max);
    indexRef.current = next;
    setIndex(next);
  }, [max]);

  function select(i: number) {
    const next = Math.max(0, Math.min(max, i));
    indexRef.current = next;
    setIndex(next);
  }

  function resetDrag() {
    drag.current = null;
    setDragOffset(0);
    setDragging(false);
  }

  return (
    <div
      className={`original-carousel ${cards ? "original-skills-carousel" : experience ? "original-experience-carousel" : "original-project-carousel"}`}
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
    >
      <div
        className="original-carousel-window"
        data-dragging={dragging || undefined}
        tabIndex={0}
        aria-label={`${label}, use arrow keys or swipe to browse`}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            select(indexRef.current + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerDown={(event) => {
          if (
            event.button !== 0 ||
            (event.target as Element).closest("a, button, input, textarea, select")
          )
            return;
          drag.current = { x: event.clientX, pointerId: event.pointerId };
        }}
        onPointerMove={(event) => {
          if (!drag.current || drag.current.pointerId !== event.pointerId) return;
          let offset = event.clientX - drag.current.x;
          if (!dragging && Math.abs(offset) < 8) return;
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          setDragging(true);
          if ((active === 0 && offset > 0) || (active === max && offset < 0)) offset *= 0.25;
          setDragOffset(offset);
        }}
        onPointerUp={(event) => {
          if (!drag.current || drag.current.pointerId !== event.pointerId) return;
          const offset = event.clientX - drag.current.x;
          if (Math.abs(offset) > 40) {
            suppressClick.current = true;
            setTimeout(() => {
              suppressClick.current = false;
            }, 0);
            select(indexRef.current + (offset < 0 ? 1 : -1));
          }
          resetDrag();
        }}
        onPointerCancel={resetDrag}
        onPointerLeave={() => {
          if (!dragging) resetDrag();
        }}
        onLostPointerCapture={resetDrag}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div
          className="original-carousel-track"
          data-centered={grouped && slides.length < visible ? "" : undefined}
          style={
            {
              "--visible-slides": slots,
              transform: `translate3d(calc(-${(active * 100) / slots}% - ${active / slots} * var(--carousel-gap, 0px) + ${dragOffset}px), 0, 0)`,
            } as CSSProperties
          }
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              className="original-slide"
              inert={i < active || i >= active + shown}
              aria-hidden={i < active || i >= active + shown || undefined}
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
            onClick={() => select(indexRef.current - 1)}
            disabled={active === 0}
            aria-label={`Previous ${label}`}
          >
            <svg viewBox="0 0 27 44" fill="none" aria-hidden="true">
              <path d="M24 1 3 22l21 21" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <button
            className="original-carousel-next"
            onClick={() => select(indexRef.current + 1)}
            disabled={active === max}
            aria-label={`Next ${label}`}
          >
            <svg viewBox="0 0 27 44" fill="none" aria-hidden="true">
              <path d="m3 1 21 21L3 43" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <div className="original-carousel-dots">
            {Array.from({ length: max + 1 }, (_, i) => (
              <button
                key={i}
                onClick={() => select(i)}
                aria-label={`Show ${label} ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
              >
                <span />
              </button>
            ))}
          </div>
        </>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {label}: {active + 1}–{Math.min(active + shown, slides.length)} of {slides.length}
      </span>
    </div>
  );
}
