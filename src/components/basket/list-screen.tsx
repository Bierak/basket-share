import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AISLES,
  groupOpenItems,
  parseQuickAdd,
  statusLabel,
  useBasket,
} from "@/lib/basket-store";
import { ProgressLine } from "@/components/basket/marks";
import { ItemRow } from "@/components/basket/item-row";

export function ListScreen({ listId }: { listId: string }) {
  const list = useBasket((state) => state.lists.find((entry) => entry.id === listId));
  const showChecked = useBasket((state) => state.showChecked);

  if (!list) {
    return (
      <div className="px-6 py-16 text-center">
        <h2 className="font-serif text-3xl text-fg">That list is gone</h2>
        <p className="mt-2 text-muted">It may have been deleted on this device.</p>
        <Link to="/" className="mt-6 inline-flex min-h-11 items-center text-mint">
          Back to lists
        </Link>
      </div>
    );
  }

  const { groups, done } = groupOpenItems(list.items);
  const visibleDone = showChecked ? done : [];

  return (
    <div className="pb-4">
      <div className="px-5">
        <p className="text-sm text-soft tabular-nums">{statusLabel(list)}</p>
        <ProgressLine list={list} className="mt-3 h-1 w-full flex-none" />
      </div>
      {groups.length === 0 && visibleDone.length === 0 ? (
        <p className="px-6 py-12 text-center text-muted">
          {list.items.length === 0
            ? "Nothing on this list yet."
            : "You got everything here."}
        </p>
      ) : (
        <div className="mt-4">
          {groups.map((group) => (
            <section key={group.aisle} className="mt-2">
              <h2 className="px-5 text-xs font-medium tracking-wide text-faint uppercase">{group.aisle}</h2>
              <ul>
                {group.items.map((item) => (
                  <ItemRow key={item.id} list={list} item={item} />
                ))}
              </ul>
            </section>
          ))}
          {visibleDone.length > 0 ? (
            <section className="mt-4">
              <h2 className="px-5 text-xs font-medium tracking-wide text-faint uppercase">Got it</h2>
              <ul>
                {visibleDone.map((item) => (
                  <ItemRow key={item.id} list={list} item={item} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function Composer({ listId }: { listId: string }) {
  const addItem = useBasket((state) => state.addItem);
  const [name, setName] = useState("");
  const [aisle, setAisle] = useState<string>("General");

  return (
    <form
      className="safe-bottom border-t border-card-border bg-app px-3 pt-2"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = parseQuickAdd(name);
        if (!parsed) return;
        addItem(listId, { ...parsed, unit: "", aisle });
        setName("");
      }}
    >
      <div className="flex gap-2 pb-2">
        <label className="sr-only" htmlFor="add-item">
          Add an item
        </label>
        <input
          id="add-item"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Add an item, like 2 lemons"
          maxLength={80}
          className="min-h-11 min-w-0 flex-1 rounded-full border border-card-border bg-card px-4 text-base text-fg outline-none placeholder:text-faint focus-visible:border-mint"
        />
        <label className="sr-only" htmlFor="add-aisle">
          Aisle
        </label>
        <select
          id="add-aisle"
          value={aisle}
          onChange={(event) => setAisle(event.target.value)}
          className="min-h-11 max-w-28 shrink-0 rounded-full border border-card-border bg-card px-3 text-sm text-fg"
        >
          {AISLES.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!name.trim()}
          className="min-h-11 shrink-0 rounded-full bg-mint px-5 text-sm font-semibold text-on-mint disabled:opacity-40"
        >
          Add
        </button>
      </div>
    </form>
  );
}
