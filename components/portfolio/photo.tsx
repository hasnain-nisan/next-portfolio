"use client";
import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { portfolioImageAssets } from "@/lib/portfolio-image-assets";

export function Photo({
  src,
  alt,
  className,
  priority = false,
  sizes = "(max-width: 768px) 90vw, 40vw",
  fit = "cover",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fit?: "cover" | "contain";
}) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const local =
    portfolioImageAssets[src] || (src.startsWith("/") && !src.startsWith("//") ? src : "");
  const source =
    local && !failedSources.includes(local)
      ? local
      : src && !failedSources.includes(src)
        ? src
        : "";
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {source ? (
        <Image
          src={source}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          unoptimized={source !== local}
          className={fit === "contain" ? "object-contain p-2" : "object-cover"}
          onError={() => setFailedSources((previous) => [...previous, source])}
        />
      ) : (
        <div
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={!alt || undefined}
          className="flex size-full items-center justify-center text-muted-foreground"
        >
          <ImageIcon className="size-8" />
        </div>
      )}
    </div>
  );
}
