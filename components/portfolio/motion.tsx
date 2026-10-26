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
      node.querySelectorAll("[data-reveal]").forEach((element) =>
        element.classList.add("original-revealed"),
      );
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
    node.querySelectorAll('[data-reveal]:not([data-reveal="portrait"])').forEach((element) =>
      observer.observe(element),
    );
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
export function Typewriter({ words, fallback }: { words: string[]; fallback: string }) {
  const [text, setText] = useState("");
  const key = JSON.stringify(words.length ? words : [fallback]);
  useEffect(() => {
    const items: string[] = JSON.parse(key);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let word = 0,
      length = 0,
      deleting = false,
      timer: ReturnType<typeof setTimeout>;
    function tick() {
      length += deleting ? -1 : 1;
      setText(items[word].slice(0, length));
      let delay = deleting ? 50 : 80;
      if (length === items[word].length && !deleting) {
        deleting = true;
        delay = 2000;
      } else if (length === 0 && deleting) {
        deleting = false;
        word = (word + 1) % items.length;
        delay = 80;
      }
      timer = setTimeout(tick, delay);
    }
    function updatePreference() {
      clearTimeout(timer);
      word = 0;
      length = 0;
      deleting = false;
      if (preference.matches) setText(items[0]);
      else timer = setTimeout(tick, 80);
    }
    preference.addEventListener("change", updatePreference);
    timer = setTimeout(preference.matches ? updatePreference : tick, preference.matches ? 0 : 80);
    return () => {
      clearTimeout(timer);
      preference.removeEventListener("change", updatePreference);
    };
  }, [key]);
  return (
    <h1 className="original-typewriter">
      <span className="sr-only">{words.join(". ") || fallback}</span>
      <span aria-hidden="true">
        {text}
        <span className="original-cursor">|</span>
      </span>
      <noscript>{words[0] || fallback}</noscript>
    </h1>
  );
}
