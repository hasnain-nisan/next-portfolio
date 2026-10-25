"use client";
import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const [failed, setFailed] = useState(false);
  const optimized = src.startsWith("https://i.ibb.co/");
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {src && !failed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={!optimized}
          className={fit === "contain" ? "object-contain p-2" : "object-cover"}
          onError={() => setFailed(true)}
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
