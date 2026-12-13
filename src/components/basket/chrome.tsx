import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { ChevronLeft, MoreHorizontal, Settings, Sun, UserRound } from "lucide-react";
import { useBasket } from "@/lib/basket-store";
import { BasketMark, StoreBadge } from "@/components/basket/marks";
import { SheetContext, type SheetRequest } from "@/components/basket/sheet-context";
import { BasketSheets } from "@/components/basket/sheets";

export function Chrome({
  variant,
  footer,
  children,
}: {
  variant: "home" | "list";
  footer?: ReactNode;
  children: ReactNode;
}) {
  const [sheet, setSheet] = useState<SheetRequest | null>(null);
  const theme = useBasket((state) => state.theme);
  const api = useMemo(
    () => ({
      open: (next: SheetRequest) => setSheet(next),
      close: () => setSheet(null),
    }),
    [],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "light" ? "#f6f3ed" : "#141414");
  }, [theme]);

  return (
    <SheetContext.Provider value={api}>
      <div className="flex min-h-dvh justify-center bg-canvas sm:items-center sm:py-4">
        <div className="flex h-dvh w-full max-w-md flex-col bg-app sm:h-[calc(100dvh-2rem)] sm:overflow-hidden sm:rounded-shell sm:border sm:border-card-border sm:shadow-shell">
          {variant === "home" ? <HomeHeader onOpen={setSheet} /> : <ListHeader onOpen={setSheet} />}
          <main className="scroll min-h-0 flex-1 overflow-y-auto">{children}</main>
          {footer}
        </div>
      </div>
      <BasketSheets sheet={sheet} setSheet={setSheet} />
    </SheetContext.Provider>
  );
}

function HomeHeader({ onOpen }: { onOpen: (sheet: SheetRequest) => void }) {
  const theme = useBasket((state) => state.theme);
  const toggleTheme = useBasket((state) => state.toggleTheme);

  return (
    <header className="safe-top px-3 pb-1">
      <div className="flex items-center gap-2">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-card-border bg-ink text-paper">
          <BasketMark className="size-7" />
        </span>
        <h1 className="min-w-0 flex-1 font-serif text-4xl leading-none font-semibold tracking-tight text-fg">
          Basket
        </h1>
        <button
          type="button"
          aria-label="Settings"
          onClick={() => onOpen({ kind: "settings" })}
          className="grid size-11 place-items-center text-mint"
        >
          <Settings className="size-6" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label="Shopper"
          onClick={() => onOpen({ kind: "profile" })}
          className="grid size-11 place-items-center text-mint"
        >
          <UserRound className="size-6" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          aria-label={theme === "dark" ? "Switch to light" : "Switch to dark"}
          onClick={toggleTheme}
          className="grid size-11 place-items-center rounded-full border border-card-border bg-elevated"
        >
          {theme === "dark" ? (
            <span className="theme-crescent" />
          ) : (
            <Sun className="size-5 text-mint" strokeWidth={1.75} />
          )}
        </button>
      </div>
    </header>
  );
}

function ListHeader({ onOpen }: { onOpen: (sheet: SheetRequest) => void }) {
  const params = useParams({ strict: false });
  const listId = typeof params.listId === "string" ? params.listId : undefined;
  const list = useBasket((state) => state.lists.find((entry) => entry.id === listId));

  return (
    <header className="safe-top px-2 pb-3">
      <div className="flex items-center gap-1">
        <Link
          to="/"
          aria-label="All lists"
          className="grid size-11 shrink-0 place-items-center text-fg"
        >
          <ChevronLeft className="size-6" />
        </Link>
        {list ? (
          <>
            <StoreBadge list={list} size="sm" />
            <h1 className="min-w-0 flex-1 truncate px-2 font-serif text-3xl leading-none text-fg">
              {list.name}
            </h1>
            <button
              type="button"
              aria-label={`${list.name} options`}
              onClick={() => onOpen({ kind: "edit-list", listId: list.id })}
              className="grid size-11 shrink-0 place-items-center text-mint"
            >
              <MoreHorizontal className="size-6" />
            </button>
          </>
        ) : (
          <h1 className="flex-1 px-2 font-serif text-3xl text-fg">List</h1>
        )}
      </div>
    </header>
  );
}
