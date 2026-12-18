"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribeToMotionPreference(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getMotionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PortfolioMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const update = () => {
      observer?.disconnect();
      node.classList.remove("original-motion-enabled");
      const elements = node.querySelectorAll("[data-reveal]");
      elements.forEach((element) => element.classList.remove("original-revealed"));
      if (preference.matches || !("IntersectionObserver" in window)) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            entry.target.classList.toggle("original-revealed", entry.isIntersecting);
          }
        },
        { root: node, threshold: 0.05 },
      );
      elements.forEach((element) => {
        if (element.getAttribute("data-reveal") === "portrait")
          element.classList.add("original-revealed");
        else observer?.observe(element);
      });
      node.classList.add("original-motion-enabled");
    };
    update();
    preference.addEventListener("change", update);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", update);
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
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    () => false,
  );
  const letters = Array.from(phrases[index] || fallback);
  const length = letters.length;

  const { count, ring, delay } = reducedMotion
    ? { count: length, ring: 0, delay: 0 }
    : heroFrame(step, length);

  useEffect(() => {
    if (!length || reducedMotion) return;
    const timer = setTimeout(() => {
      if (step > 0 && count === 0) {
        setFrame({ index: (index + 1) % phrases.length, step: 0 });
      } else {
        setFrame({ index, step: step + 1 });
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [index, step, length, phrases.length, delay, count, reducedMotion]);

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
