"use client";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  ["About", "about"],
  ["Experience", "workExperience"],
  ["Skills", "skills"],
  ["Projects", "projects"],
];
export function Navigation({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/95 backdrop-blur-xl">
      <div className="page-width flex h-20 items-center justify-between gap-4">
        <a
          href="#hero"
          aria-label={`${name}, home`}
          className="flex items-center gap-3 font-semibold tracking-tight"
        >
          <span className="flex size-10 items-center justify-center rounded-xl border border-primary/30 font-mono text-primary">
            N.
          </span>
          <span className="hidden sm:inline">{name}</span>
        </a>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {links.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className="py-3 text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="min-h-11">
            <a href="#contact">
              Let&apos;s talk <ArrowUpRight />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 md:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="page-width grid gap-1 border-t border-border py-4 md:hidden"
        >
          {links.map(([label, id]) => (
            <a
              key={id}
              onClick={() => setOpen(false)}
              href={`#${id}`}
              className="rounded-lg px-3 py-3 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
