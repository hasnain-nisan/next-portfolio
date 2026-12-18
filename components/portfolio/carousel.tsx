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
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous" | null>(null);
  const [visible, setVisible] = useState(1);
  const windowRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const requested = useRef<number | null>(null);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const grouped = experience || cards;

  useEffect(() => {
    if (!grouped) return;
    const tablet = window.matchMedia("(min-width: 768px)");
    const update = () => setVisible(tablet.matches ? 2 : 1);
    update();
    tablet.addEventListener("change", update);
    return () => {
      tablet.removeEventListener("change", update);
    };
  }, [grouped]);

  const shown = Math.max(1, Math.min(visible, slides.length));
  const max = Math.max(0, slides.length - shown);
  const active = Math.min(index, max);

  function positionFor(i: number) {
    const viewport = windowRef.current;
    const track = viewport?.firstElementChild;
    const slide = track?.children[i];
    if (!viewport || !track || !slide) return 0;
    return Math.min(
      viewport.scrollWidth - viewport.clientWidth,
      slide.getBoundingClientRect().left - track.getBoundingClientRect().left,
    );
  }

  function select(i: number) {
    const next = Math.max(0, Math.min(max, i));
    const viewport = windowRef.current;
    if (!viewport) return;
    if (next !== indexRef.current) {
      setDirection(next > indexRef.current ? "next" : "previous");
    }
    indexRef.current = next;
    requested.current = next;
    setIndex(next);
    viewport.scrollTo({
      left: positionFor(next),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  function syncFromScroll() {
    const viewport = windowRef.current;
    if (!viewport) return;
    let nearest = 0;
    let distance = Infinity;
    for (let i = 0; i <= max; i++) {
      const delta = Math.abs(viewport.scrollLeft - positionFor(i));
      if (delta < distance) {
        nearest = i;
        distance = delta;
      }
    }
    if (nearest !== indexRef.current) {
      setDirection(nearest > indexRef.current ? "next" : "previous");
    }
    indexRef.current = nearest;
    setIndex(nearest);
  }

  useEffect(() => {
    const viewport = windowRef.current;
    if (!viewport) return;
    const next = Math.min(indexRef.current, max);
    requested.current = null;
    indexRef.current = next;
    setIndex(next);
    const track = viewport.firstElementChild;
    const slide = track?.children[next];
    if (track && slide) {
      viewport.scrollTo({
        left: Math.min(
          viewport.scrollWidth - viewport.clientWidth,
          slide.getBoundingClientRect().left - track.getBoundingClientRect().left,
        ),
        behavior: "instant",
      });
    }
  }, [shown, max]);

  useEffect(
    () => () => {
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
    },
    [],
  );

  return (
    <div
      className={`original-carousel ${cards ? "original-skills-carousel" : experience ? "original-experience-carousel" : "original-project-carousel"}`}
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
    >
      <div
        ref={windowRef}
        className="original-carousel-window"
        tabIndex={0}
        aria-label={`${label}, use arrow keys or swipe to browse`}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            select(indexRef.current + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onPointerDown={() => {
          requested.current = null;
        }}
        onWheel={() => {
          requested.current = null;
        }}
        onScroll={() => {
          if (requested.current === null) syncFromScroll();
          if (scrollTimer.current) clearTimeout(scrollTimer.current);
          scrollTimer.current = setTimeout(() => {
            requested.current = null;
            syncFromScroll();
          }, 160);
        }}
      >
        <div
          className="original-carousel-track"
          style={{ "--visible-slides": shown } as CSSProperties}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              className="original-slide"
              data-enter={
                direction === "next" && i === active + shown - 1
                  ? "next"
                  : direction === "previous" && i === active
                    ? "previous"
                    : undefined
              }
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
