import { Check } from "lucide-react";
import type { Item, StoreList } from "@/lib/basket-store";
import { COLOR_BG, qtyLabel, useBasket } from "@/lib/basket-store";
import { cn } from "@/lib/cn";
import { useSheets } from "@/components/basket/sheet-context";

export function ItemRow({
  list,
  item,
  showAisle,
}: {
  list: StoreList;
  item: Item;
  showAisle?: boolean;
}) {
  const toggleItem = useBasket((state) => state.toggleItem);
  const sheets = useSheets();
  const qty = qtyLabel(item);

  return (
    <li className="flex items-center gap-1 pr-2">
      <button
        type="button"
        aria-pressed={item.checked}
        aria-label={item.checked ? `Mark ${item.name} still needed` : `Got ${item.name}`}
        onClick={() => toggleItem(list.id, item.id)}
        className="grid size-11 shrink-0 place-items-center"
      >
        <span
          className={cn(
            "grid size-7 place-items-center rounded-full border-2",
            item.checked
              ? cn(COLOR_BG[list.color], "border-transparent text-ink check-on")
              : "border-muted text-transparent",
          )}
        >
          <Check className="size-4" strokeWidth={3} />
        </span>
      </button>
      <button
        type="button"
        onClick={() => sheets.open({ kind: "edit-item", listId: list.id, itemId: item.id })}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 py-1.5 text-left"
      >
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-base",
              item.checked ? "text-muted line-through" : "text-fg",
            )}
          >
            {item.name}
          </span>
          {showAisle ? <span className="block text-xs text-faint">{item.aisle}</span> : null}
        </span>
        {qty ? <span className="shrink-0 text-sm text-muted tabular-nums">{qty}</span> : null}
      </button>
    </li>
  );
}
