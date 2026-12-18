"use client";
import { useEffect, useRef, useState } from "react";

export function PortfolioMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    node.classList.add("original-motion-enabled");

    // The hero is visible on first paint, so start its portrait reveal directly
    // instead of waiting for an observer notification from the scroll container.
    const portrait = node.querySelector('[data-reveal="portrait"]');
    portrait?.classList.add("original-revealed");

    const revealAll = () => {
      node
        .querySelectorAll("[data-reveal]")
        .forEach((element) => element.classList.add("original-revealed"));
    };

    // Keep the content visible in older browsers that do not implement
    // IntersectionObserver; the decorative CSS and typewriter still animate.
    if (!("IntersectionObserver" in window)) {
      revealAll();
      return () => node.classList.remove("original-motion-enabled");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("original-revealed");
            if (entry.target.getAttribute("data-reveal") !== "project-image")
              observer.unobserve(entry.target);
          } else if (entry.target.getAttribute("data-reveal") === "project-image")
            entry.target.classList.remove("original-revealed");
      },
      { root: node, threshold: 0 },
    );
    node
      .querySelectorAll('[data-reveal]:not([data-reveal="portrait"])')
      .forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      node.classList.remove("original-motion-enabled");
    };
  }, []);
  return (
    <div ref={root} className="original-portfolio">
      {children}
    </div>
  );
}

// Each typing phase controls both the visible text and the gold outline.
function heroFrame(step: number, length: number) {
  if (step < length) {
    return { count: step, ring: step < length / 2 ? 0 : 1, delay: step ? 95 : 180 };
  }
  if (step === length) return { count: length, ring: 2, delay: 800 };
  if (step === length + 1) return { count: length, ring: 3, delay: 800 };
  if (step === length + 2) return { count: length, ring: 4, delay: 220 };

  const count = Math.max(0, 2 * length + 2 - step);
  return { count, ring: count > length / 2 ? 4 : "fade", delay: count ? 55 : 550 };
}

export function HeroIntro({
  name,
  words,
  fallback,
  children,
}: {
  name: string;
  words: string[];
  fallback: string;
  children: React.ReactNode;
}) {
  const phrases = words.map((word) => word.trim()).filter(Boolean);
  if (!phrases.length) phrases.push(fallback);
  const [{ index, step }, setFrame] = useState({ index: 0, step: 0 });
  const letters = Array.from(phrases[index] || fallback);
  const length = letters.length;

  const { count, ring, delay } = heroFrame(step, length);

  useEffect(() => {
    if (!length) return;
    const timer = setTimeout(() => {
      if (step > 0 && count === 0) {
        setFrame({ index: (index + 1) % phrases.length, step: 0 });
      } else {
        setFrame({ index, step: step + 1 });
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [index, step, length, phrases.length, delay, count]);

  return (
    <>
      <div data-reveal="portrait">
        <div className="original-rings" data-ring={ring} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        {children}
      </div>
      <p className="original-name">{name}</p>
      <h1 className="original-typewriter">
        <span className="sr-only">{phrases.join(". ")}</span>
        <span aria-hidden="true">
          {letters.slice(0, count).join("")}
          <span className="original-cursor">|</span>
        </span>
        <noscript>{phrases[0]}</noscript>
      </h1>
    </>
  );
}
