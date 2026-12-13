import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Plus } from "lucide-react";
import {
  groupOpenItems,
  headline,
  statusLabel,
  totalLeft,
  useBasket,
  type StoreList,
} from "@/lib/basket-store";
import { cn } from "@/lib/cn";
import { GripDots, ProgressLine, StoreBadge } from "@/components/basket/marks";
import { ItemRow } from "@/components/basket/item-row";
import { useSheets } from "@/components/basket/sheet-context";

export function HomeScreen() {
  const lists = useBasket((state) => state.lists);
  const tab = useBasket((state) => state.tab);
  const setTab = useBasket((state) => state.setTab);
  const showChecked = useBasket((state) => state.showChecked);
  const sheets = useSheets();
  const left = totalLeft(lists);

  return (
    <div className="px-4 pt-4 pb-8">
      <p className="text-base text-soft tabular-nums">{headline(left)}</p>
      <p className="mt-1 text-sm text-faint">Saved</p>
      <div
        className="mt-4 grid grid-cols-2 rounded-full bg-seg p-1"
        role="tablist"
        aria-label="List view"
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          setTab(tab === "lists" ? "all" : "lists");
        }}
      >
        <TabButton selected={tab === "lists"} onClick={() => setTab("lists")} id="tab-lists">
          Lists
        </TabButton>
        <TabButton selected={tab === "all"} onClick={() => setTab("all")} id="tab-all">
          All stores
        </TabButton>
      </div>
      <div className="mt-4" role="tabpanel" aria-labelledby={tab === "lists" ? "tab-lists" : "tab-all"}>
        {tab === "lists" ? (
          <ListStack lists={lists} onCreate={() => sheets.open({ kind: "new-list" })} />
        ) : (
          <AllStores lists={lists} showChecked={showChecked} />
        )}
      </div>
    </div>
  );
}

function TabButton({
  selected,
  onClick,
  id,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  id: string;
  children: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "min-h-11 rounded-full text-base font-medium transition-colors",
        selected ? "border border-pill-border bg-pill text-fg" : "border border-transparent text-muted",
      )}
    >
      {children}
    </button>
  );
}

function ListStack({ lists, onCreate }: { lists: StoreList[]; onCreate: () => void }) {
  const [dragId, setDragId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      {lists.length === 0 ? (
        <p className="px-2 py-10 text-center text-muted">No lists yet. Start with the store you’re heading to.</p>
      ) : (
        lists.map((list) => (
          <ListCard key={list.id} list={list} dragging={dragId === list.id} setDragId={setDragId} />
        ))
      )}
      <button
        type="button"
        onClick={onCreate}
        className="mt-1 flex min-h-12 items-center justify-center gap-2 rounded-full text-sm font-medium text-mint"
      >
        <Plus className="size-4" />
        New list
      </button>
    </div>
  );
}

function ListCard({
  list,
  dragging,
  setDragId,
}: {
  list: StoreList;
  dragging: boolean;
  setDragId: (id: string | null) => void;
}) {
  return (
    <article
      data-list-id={list.id}
      className={cn(
        "press flex items-stretch rounded-card border border-card-border bg-card",
        dragging && "relative z-10 opacity-80",
      )}
    >
      <Grip listId={list.id} name={list.name} setDragId={setDragId} />
      <Link
        to="/list/$listId"
        params={{ listId: list.id }}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-4"
      >
        <StoreBadge list={list} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg leading-tight font-semibold text-fg">{list.name}</span>
          <span className="mt-1 flex items-center gap-2">
            <span className="shrink-0 text-sm text-muted">{list.name}</span>
            <ProgressLine list={list} />
          </span>
        </span>
        <span className="shrink-0 text-sm text-soft tabular-nums">{statusLabel(list)}</span>
        <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden="true" />
      </Link>
    </article>
  );
}

function Grip({
  listId,
  name,
  setDragId,
}: {
  listId: string;
  name: string;
  setDragId: (id: string | null) => void;
}) {
  const moveList = useBasket((state) => state.moveList);
  const reorderTo = useBasket((state) => state.reorderTo);
  const origin = useRef<{ y: number; active: boolean } | null>(null);

  return (
    <button
      type="button"
      className="grip grid w-9 shrink-0 place-items-center"
      aria-label={`Reorder ${name}. Use arrow keys.`}
      onKeyDown={(event) => {
        if (event.key === "ArrowUp") {
          event.preventDefault();
          moveList(listId, -1);
        }
        if (event.key === "ArrowDown") {
          event.preventDefault();
          moveList(listId, 1);
        }
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        origin.current = { y: event.clientY, active: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = origin.current;
        if (!start) return;
        if (!start.active && Math.abs(event.clientY - start.y) < 6) return;
        start.active = true;
        setDragId(listId);
        const over = rowUnder(event.clientY, listId);
        if (!over) return;
        const lists = useBasket.getState().lists;
        const from = lists.findIndex((entry) => entry.id === listId);
        const to = lists.findIndex((entry) => entry.id === over);
        const node = document.querySelector<HTMLElement>(`[data-list-id="${CSS.escape(over)}"]`);
        if (!node || from < 0 || to < 0) return;
        const rect = node.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        if (from < to && event.clientY < mid) return;
        if (from > to && event.clientY > mid) return;
        reorderTo(listId, over);
      }}
      onPointerUp={() => {
        origin.current = null;
        setDragId(null);
      }}
      onPointerCancel={() => {
        origin.current = null;
        setDragId(null);
      }}
    >
      <GripDots />
    </button>
  );
}

function rowUnder(y: number, activeId: string) {
  const nodes = document.querySelectorAll<HTMLElement>("[data-list-id]");
  for (const node of nodes) {
    const id = node.dataset.listId;
    if (!id || id === activeId) continue;
    const rect = node.getBoundingClientRect();
    if (y >= rect.top && y <= rect.bottom) return id;
  }
  return null;
}

function AllStores({ lists, showChecked }: { lists: StoreList[]; showChecked: boolean }) {
  const left = totalLeft(lists);
  if (lists.length === 0) {
    return <p className="px-2 py-10 text-center text-muted">Add a list and it will show up here.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
      {left === 0 ? (
        <p className="px-2 py-6 text-center text-muted">Every list is clear.</p>
      ) : null}
      {lists.map((list) => (
        <StoreGroup key={list.id} list={list} showChecked={showChecked} />
      ))}
    </div>
  );
}

function StoreGroup({ list, showChecked }: { list: StoreList; showChecked: boolean }) {
  const { groups, done } = groupOpenItems(list.items);
  const openCount = groups.reduce((count, group) => count + group.items.length, 0);
  return (
    <section className="overflow-hidden rounded-card border border-card-border bg-card">
      <Link
        to="/list/$listId"
        params={{ listId: list.id }}
        className="flex items-center gap-3 px-3 py-3"
      >
        <StoreBadge list={list} size="sm" />
        <span className="min-w-0 flex-1 truncate font-semibold text-fg">{list.name}</span>
        <span className="text-sm text-soft tabular-nums">{statusLabel(list)}</span>
        <ChevronRight className="size-4 text-faint" aria-hidden="true" />
      </Link>
      {openCount > 0 || (showChecked && done.length > 0) ? (
        <div className="border-t border-card-border">
          {groups.map((group) => (
            <ul key={group.aisle}>
              {group.items.map((item) => (
                <ItemRow key={item.id} list={list} item={item} showAisle />
              ))}
            </ul>
          ))}
          {showChecked && done.length > 0 ? (
            <ul>
              {done.map((item) => (
                <ItemRow key={item.id} list={list} item={item} showAisle />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
