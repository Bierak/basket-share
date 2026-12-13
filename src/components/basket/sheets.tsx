import { useEffect, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Switch from "@radix-ui/react-switch";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  AISLES,
  LIST_COLORS,
  LIST_ICONS,
  useBasket,
  type ListColor,
  type ListIcon,
} from "@/lib/basket-store";
import { cn } from "@/lib/cn";
import { ListGlyph, StoreBadge } from "@/components/basket/marks";
import type { SheetRequest } from "@/components/basket/sheet-context";

const fieldClass =
  "w-full rounded-2xl border border-card-border bg-app px-4 py-3 text-base text-fg outline-none placeholder:text-faint focus-visible:border-mint";

const primaryClass =
  "min-h-11 rounded-full bg-mint px-4 text-sm font-semibold text-on-mint disabled:opacity-40";

const ghostClass =
  "min-h-11 rounded-full border border-card-border bg-app px-4 text-sm font-medium text-fg disabled:opacity-40";

export function BasketSheets({
  sheet,
  setSheet,
}: {
  sheet: SheetRequest | null;
  setSheet: (sheet: SheetRequest | null) => void;
}) {
  const close = (open: boolean) => {
    if (!open) setSheet(null);
  };
  return (
    <>
      <SettingsSheet open={sheet?.kind === "settings"} onOpenChange={close} />
      <ProfileSheet open={sheet?.kind === "profile"} onOpenChange={close} />
      <NewListSheet open={sheet?.kind === "new-list"} onOpenChange={close} />
      <EditListSheet
        listId={sheet?.kind === "edit-list" ? sheet.listId : null}
        onOpenChange={close}
      />
      <EditItemSheet
        listId={sheet?.kind === "edit-item" ? sheet.listId : null}
        itemId={sheet?.kind === "edit-item" ? sheet.itemId : null}
        onOpenChange={close}
      />
    </>
  );
}

function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content className="sheet-panel fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-shell border border-card-border bg-card px-5 pt-3 pb-8 outline-none">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
          <Dialog.Title className="font-serif text-3xl text-fg">{title}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">{description}</Dialog.Description>
          <div className="mt-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SettingsSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const showChecked = useBasket((state) => state.showChecked);
  const setShowChecked = useBasket((state) => state.setShowChecked);
  const clearChecked = useBasket((state) => state.clearChecked);
  const resetDemo = useBasket((state) => state.resetDemo);
  const finished = useBasket((state) =>
    state.lists.reduce(
      (count, list) => count + list.items.filter((entry) => entry.checked).length,
      0,
    ),
  );
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmReset(false);
  }, [open]);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Settings"
      description="Lists stay on this device."
    >
      <label className="flex items-center justify-between gap-4 py-2">
        <span>
          <span className="block text-base text-fg">Show finished items</span>
          <span className="block text-sm text-muted">Keep what you’ve already got.</span>
        </span>
        <Switch.Root
          checked={showChecked}
          onCheckedChange={setShowChecked}
          aria-label="Show finished items"
          className="relative h-7 w-12 shrink-0 rounded-full bg-elevated data-[state=checked]:bg-mint"
        >
          <Switch.Thumb className="block size-5 translate-x-1 rounded-full bg-paper shadow-sm transition-transform data-[state=checked]:translate-x-6" />
        </Switch.Root>
      </label>
      <div className="mt-4 grid gap-2">
        <button
          type="button"
          className={ghostClass}
          disabled={finished === 0}
          onClick={() => clearChecked()}
        >
          Clear finished items{finished > 0 ? ` (${finished})` : ""}
        </button>
        {confirmReset ? (
          <button
            type="button"
            className="min-h-11 rounded-full bg-coral px-4 text-sm font-semibold text-ink"
            onClick={() => {
              resetDemo();
              setConfirmReset(false);
              onOpenChange(false);
            }}
          >
            Replace my lists with the sample trip
          </button>
        ) : (
          <button type="button" className={ghostClass} onClick={() => setConfirmReset(true)}>
            Restore sample lists
          </button>
        )}
      </div>
    </Sheet>
  );
}

function ProfileSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const shopperName = useBasket((state) => state.shopperName);
  const setShopperName = useBasket((state) => state.setShopperName);
  const initial = shopperName.trim().charAt(0).toUpperCase();

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Shopper"
      description="A name for this device. No account."
    >
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-mint text-xl font-semibold text-on-mint">
        {initial || "?"}
      </div>
      <label className="block text-sm text-muted" htmlFor="shopper-name">
        Your name
      </label>
      <input
        id="shopper-name"
        value={shopperName}
        onChange={(event) => setShopperName(event.target.value)}
        placeholder="Alex"
        maxLength={40}
        className={cn(fieldClass, "mt-2")}
        autoComplete="nickname"
      />
    </Sheet>
  );
}

function NewListSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const addList = useBasket((state) => state.addList);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [color, setColor] = useState<ListColor>("teal");
  const [icon, setIcon] = useState<ListIcon>("basket");

  useEffect(() => {
    if (!open) return;
    setName("");
    setColor("teal");
    setIcon("basket");
  }, [open]);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="New list"
      description="One list per store keeps the trip short."
    >
      <Preview name={name} color={color} icon={icon} />
      <label className="mt-4 block text-sm text-muted" htmlFor="new-list-name">
        Store or list name
      </label>
      <input
        id="new-list-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Costco"
        maxLength={40}
        className={cn(fieldClass, "mt-2")}
      />
      <ColorPicker color={color} onChange={setColor} />
      <IconPicker icon={icon} onChange={setIcon} />
      <button
        type="button"
        className={cn(primaryClass, "mt-5 w-full")}
        disabled={!name.trim()}
        onClick={() => {
          const id = addList({ name, color, icon });
          if (!id) return;
          onOpenChange(false);
          void navigate({ to: "/list/$listId", params: { listId: id } });
        }}
      >
        Create list
      </button>
    </Sheet>
  );
}

function EditListSheet({
  listId,
  onOpenChange,
}: {
  listId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const list = useBasket((state) => state.lists.find((entry) => entry.id === listId));
  const lists = useBasket((state) => state.lists);
  const updateList = useBasket((state) => state.updateList);
  const removeList = useBasket((state) => state.removeList);
  const moveList = useBasket((state) => state.moveList);
  const clearChecked = useBasket((state) => state.clearChecked);
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const [name, setName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const index = lists.findIndex((entry) => entry.id === listId);
  const finished = list?.items.filter((entry) => entry.checked).length ?? 0;

  useEffect(() => {
    const current = useBasket.getState().lists.find((entry) => entry.id === listId);
    setName(current?.name ?? "");
    setConfirmDelete(false);
  }, [listId]);

  return (
    <Sheet
      open={Boolean(listId && list)}
      onOpenChange={onOpenChange}
      title={list?.name ?? "List"}
      description="Rename it, recolor it, or clear what you already bought."
    >
      {list ? (
        <>
          <label className="block text-sm text-muted" htmlFor="edit-list-name">
            Name
          </label>
          <input
            id="edit-list-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (event.target.value.trim()) updateList(list.id, { name: event.target.value });
            }}
            maxLength={40}
            className={cn(fieldClass, "mt-2")}
          />
          <ColorPicker
            color={list.color}
            onChange={(color) => updateList(list.id, { color })}
          />
          <IconPicker icon={list.icon} onChange={(icon) => updateList(list.id, { icon })} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              className={ghostClass}
              disabled={index <= 0}
              onClick={() => moveList(list.id, -1)}
            >
              Move up
            </button>
            <button
              type="button"
              className={ghostClass}
              disabled={index < 0 || index >= lists.length - 1}
              onClick={() => moveList(list.id, 1)}
            >
              Move down
            </button>
          </div>
          <button
            type="button"
            className={cn(ghostClass, "mt-2 w-full")}
            disabled={finished === 0}
            onClick={() => clearChecked(list.id)}
          >
            Clear finished in this list
          </button>
          {confirmDelete ? (
            <button
              type="button"
              className="mt-2 min-h-11 w-full rounded-full bg-coral text-sm font-semibold text-ink"
              onClick={() => {
                const viewing = params.listId === list.id;
                removeList(list.id);
                onOpenChange(false);
                if (viewing) void navigate({ to: "/" });
              }}
            >
              Delete {list.name}
            </button>
          ) : (
            <button
              type="button"
              className="mt-2 min-h-11 w-full text-sm font-medium text-coral"
              onClick={() => setConfirmDelete(true)}
            >
              Delete list
            </button>
          )}
        </>
      ) : null}
    </Sheet>
  );
}

function EditItemSheet({
  listId,
  itemId,
  onOpenChange,
}: {
  listId: string | null;
  itemId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const item = useBasket((state) =>
    state.lists.find((list) => list.id === listId)?.items.find((entry) => entry.id === itemId),
  );
  const updateItem = useBasket((state) => state.updateItem);
  const removeItem = useBasket((state) => state.removeItem);
  const [name, setName] = useState("");

  useEffect(() => {
    const current = useBasket
      .getState()
      .lists.find((list) => list.id === listId)
      ?.items.find((entry) => entry.id === itemId);
    setName(current?.name ?? "");
  }, [listId, itemId]);

  if (!listId || !itemId) {
    return (
      <Sheet open={false} onOpenChange={onOpenChange} title="Item" description="">
        {null}
      </Sheet>
    );
  }

  return (
    <Sheet
      open={Boolean(item)}
      onOpenChange={onOpenChange}
      title="Edit item"
      description="Quantity, aisle, or take it off the list."
    >
      {item ? (
        <>
          <label className="block text-sm text-muted" htmlFor="item-name">
            Item
          </label>
          <input
            id="item-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (event.target.value.trim()) updateItem(listId, itemId, { name: event.target.value });
            }}
            maxLength={80}
            className={cn(fieldClass, "mt-2")}
          />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <span className="block text-sm text-muted">Quantity</span>
              <div className="mt-2 flex items-center justify-between rounded-2xl border border-card-border bg-app">
                <button
                  type="button"
                  className="grid size-11 place-items-center text-lg text-fg"
                  aria-label="Decrease quantity"
                  onClick={() => updateItem(listId, itemId, { qty: Math.max(1, item.qty - 1) })}
                >
                  −
                </button>
                <span className="tabular-nums text-fg">{item.qty}</span>
                <button
                  type="button"
                  className="grid size-11 place-items-center text-lg text-fg"
                  aria-label="Increase quantity"
                  onClick={() => updateItem(listId, itemId, { qty: Math.min(99, item.qty + 1) })}
                >
                  +
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm text-muted" htmlFor="item-unit">
                Unit
              </label>
              <input
                id="item-unit"
                value={item.unit}
                onChange={(event) => updateItem(listId, itemId, { unit: event.target.value })}
                placeholder="lb"
                maxLength={16}
                className={cn(fieldClass, "mt-2")}
              />
            </div>
          </div>
          <label className="mt-4 block text-sm text-muted" htmlFor="item-aisle">
            Aisle
          </label>
          <select
            id="item-aisle"
            value={item.aisle || "General"}
            onChange={(event) => updateItem(listId, itemId, { aisle: event.target.value })}
            className={cn(fieldClass, "mt-2")}
          >
            {AISLES.map((aisle) => (
              <option key={aisle} value={aisle}>
                {aisle}
              </option>
            ))}
            {item.aisle && !AISLES.includes(item.aisle as (typeof AISLES)[number]) ? (
              <option value={item.aisle}>{item.aisle}</option>
            ) : null}
          </select>
          <button
            type="button"
            className="mt-5 min-h-11 w-full text-sm font-medium text-coral"
            onClick={() => {
              removeItem(listId, itemId);
              onOpenChange(false);
            }}
          >
            Remove item
          </button>
        </>
      ) : (
        <p className="text-sm text-muted">That item is already off the list.</p>
      )}
    </Sheet>
  );
}

function Preview({ name, color, icon }: { name: string; color: ListColor; icon: ListIcon }) {
  const label = name.trim() || "New list";
  return (
    <div className="flex items-center gap-3 rounded-card border border-card-border bg-app px-3 py-3">
      <StoreBadge list={{ color, icon }} size="sm" />
      <span className="truncate font-semibold text-fg">{label}</span>
      <span className="ml-auto text-sm text-soft">Empty</span>
    </div>
  );
}

function ColorPicker({ color, onChange }: { color: ListColor; onChange: (color: ListColor) => void }) {
  return (
    <div className="mt-4">
      <span className="text-sm text-muted">Color</span>
      <div className="mt-2 flex gap-2" role="radiogroup" aria-label="List color">
        {LIST_COLORS.map((entry) => (
          <button
            key={entry}
            type="button"
            role="radio"
            aria-checked={color === entry}
            aria-label={entry}
            onClick={() => onChange(entry)}
            className={cn(
              "size-11 rounded-full",
              color === entry && "ring-2 ring-fg ring-offset-2 ring-offset-card",
              entry === "teal" && "bg-teal",
              entry === "coral" && "bg-coral",
              entry === "blue" && "bg-blue",
              entry === "sage" && "bg-sage",
              entry === "amber" && "bg-amber",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function IconPicker({ icon, onChange }: { icon: ListIcon; onChange: (icon: ListIcon) => void }) {
  return (
    <div className="mt-4">
      <span className="text-sm text-muted">Icon</span>
      <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="List icon">
        {LIST_ICONS.map((entry) => (
          <button
            key={entry}
            type="button"
            role="radio"
            aria-checked={icon === entry}
            onClick={() => onChange(entry)}
            className={cn(
              "flex min-h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium capitalize",
              icon === entry
                ? "border-mint bg-elevated text-fg"
                : "border-card-border text-muted",
            )}
          >
            <ListGlyph icon={entry} className="size-4" />
            {entry}
          </button>
        ))}
      </div>
    </div>
  );
}
