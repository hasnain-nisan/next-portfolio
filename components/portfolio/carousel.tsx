"use client";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ContentCarousel({
  children,
  label,
  className,
}: {
  children: React.ReactNode;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollBy({
      left: direction * ref.current.clientWidth,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }
  return (
    <div role="region" aria-label={label} aria-roledescription="carousel">
      <div
        ref={ref}
        tabIndex={0}
        aria-label={`${label}, scroll to browse`}
        className={cn(
          "content-carousel overscroll-x-contain snap-x snap-proximity pb-5",
          className,
        )}
      >
        {children}
      </div>
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">Scroll to explore</p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            className="size-11 rounded-full"
            onClick={() => move(-1)}
            aria-label={`Previous ${label}`}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-11 rounded-full"
            onClick={() => move(1)}
            aria-label={`Next ${label}`}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
