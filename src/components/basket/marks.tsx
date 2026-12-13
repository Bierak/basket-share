import { Target } from "lucide-react";
import type { ListIcon, StoreList } from "@/lib/basket-store";
import { COLOR_BG, itemsLeft } from "@/lib/basket-store";
import { cn } from "@/lib/cn";

export function BasketMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <path
        d="M16.5 19.5c.3-4.6 3.2-7.5 7.5-7.5s7.2 2.9 7.5 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M10 19.5h28l-2.3 16.4a3 3 0 0 1-3 2.6H15.3a3 3 0 0 1-3-2.6L10 19.5z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M13 26.5h22M15 32.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M19 20l1.8 18M29 20l-1.8 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function ListGlyph({ icon, className }: { icon: ListIcon; className?: string }) {
  if (icon === "target") {
    return <Target className={className} strokeWidth={2.25} aria-hidden="true" />;
  }
  return <BasketMark className={className} />;
}

export function GripDots() {
  return (
    <span className="grid grid-cols-2 gap-0.5" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="grip-dot rounded-full bg-faint" />
      ))}
    </span>
  );
}

export function StoreBadge({
  list,
  size = "md",
}: {
  list: Pick<StoreList, "color" | "icon">;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full text-ink",
        COLOR_BG[list.color],
        size === "sm" ? "size-9" : "size-12",
      )}
    >
      <ListGlyph icon={list.icon} className={size === "sm" ? "size-4" : "size-6"} />
    </span>
  );
}

export function ProgressLine({ list, className }: { list: StoreList; className?: string }) {
  const total = list.items.length;
  const done = total - itemsLeft(list);
  if (total === 0) {
    return <span className={cn("h-px min-w-6 flex-1 bg-line", className)} aria-hidden="true" />;
  }
  const width = `${(done / total) * 100}%`;
  return (
    <span
      className={cn("relative h-0.5 min-w-6 flex-1 overflow-hidden rounded-full bg-line", className)}
      aria-hidden="true"
    >
      <span
        className={cn("absolute inset-y-0 left-0 bar-fill", COLOR_BG[list.color])}
        style={{ width }}
      />
    </span>
  );
}
