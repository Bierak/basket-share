import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const LIST_COLORS = ["teal", "coral", "blue", "sage", "amber"] as const;
export const LIST_ICONS = ["basket", "target"] as const;

export type ListColor = (typeof LIST_COLORS)[number];
export type ListIcon = (typeof LIST_ICONS)[number];

export type Item = {
  id: string;
  name: string;
  qty: number;
  unit: string;
  aisle: string;
  checked: boolean;
};

export type StoreList = {
  id: string;
  name: string;
  color: ListColor;
  icon: ListIcon;
  items: Item[];
};

export const AISLES = [
  "General",
  "Produce",
  "Dairy",
  "Meat",
  "Bakery",
  "Frozen",
  "Pantry",
  "Beverages",
  "Household",
  "Lighting",
  "Paint",
  "Hardware",
] as const;

const AISLE_RANK = new Map<string, number>(AISLES.map((aisle, index) => [aisle, index]));

export function aisleRank(aisle: string) {
  return AISLE_RANK.get(aisle) ?? AISLES.length;
}

function item(
  id: string,
  name: string,
  aisle: string,
  extra?: Partial<Pick<Item, "qty" | "unit" | "checked">>,
): Item {
  return {
    id,
    name,
    aisle,
    qty: extra?.qty ?? 1,
    unit: extra?.unit ?? "",
    checked: extra?.checked ?? false,
  };
}

export function createSeedLists(): StoreList[] {
  return [
    {
      id: "publix",
      name: "Publix",
      color: "teal",
      icon: "basket",
      items: [
        item("publix-milk", "Whole milk", "Dairy", { unit: "gal" }),
        item("publix-eggs", "Large eggs", "Dairy", { unit: "dozen" }),
        item("publix-bread", "Sourdough loaf", "Bakery"),
        item("publix-bananas", "Bananas", "Produce"),
        item("publix-chicken", "Chicken thighs", "Meat", { qty: 2, unit: "lb" }),
        item("publix-yogurt", "Greek yogurt", "Dairy"),
        item("publix-spinach", "Baby spinach", "Produce"),
        item("publix-coffee", "Coffee beans", "Pantry"),
        item("publix-oj", "Orange juice", "Beverages"),
        item("publix-pasta", "Spaghetti", "Pantry"),
        item("publix-tomatoes", "Crushed tomatoes", "Pantry"),
        item("publix-cheddar", "Sharp cheddar", "Dairy"),
        item("publix-butter", "Salted butter", "Dairy"),
        item("publix-avocado", "Avocados", "Produce", { qty: 3 }),
        item("publix-salt", "Sea salt", "Pantry", { checked: true }),
        item("publix-napkins", "Napkins", "Household", { checked: true }),
      ],
    },
    {
      id: "target",
      name: "Target",
      color: "coral",
      icon: "target",
      items: [],
    },
    {
      id: "walmart",
      name: "Walmart",
      color: "blue",
      icon: "basket",
      items: [
        item("walmart-towels", "Paper towels", "Household"),
        item("walmart-soap", "Dish soap", "Household", { checked: true }),
      ],
    },
    {
      id: "home",
      name: "Home Improvement",
      color: "sage",
      icon: "basket",
      items: [
        item("home-bulbs", "LED bulbs", "Lighting", { qty: 4 }),
        item("home-tape", "Painter's tape", "Paint"),
        item("home-hooks", "Command hooks", "Hardware"),
      ],
    },
  ];
}

export function itemsLeft(list: StoreList) {
  return list.items.reduce((count, entry) => count + (entry.checked ? 0 : 1), 0);
}

export function totalLeft(lists: StoreList[]) {
  return lists.reduce((count, list) => count + itemsLeft(list), 0);
}

export function statusLabel(list: StoreList) {
  if (list.items.length === 0) return "Empty";
  const left = itemsLeft(list);
  if (left === 0) return "Done";
  return `${left} left`;
}

export function headline(count: number) {
  if (count === 0) return "Nothing left to get";
  if (count === 1) return "1 item still to get";
  return `${count} items still to get`;
}

export function qtyLabel(entry: Item) {
  if (entry.unit) return `${entry.qty} ${entry.unit}`;
  if (entry.qty > 1) return String(entry.qty);
  return "";
}

export function parseQuickAdd(raw: string): { name: string; qty: number } | null {
  const text = raw.trim().replace(/\s+/g, " ");
  if (!text) return null;
  let name = text;
  let qty = 1;
  const lead = text.match(/^(\d{1,2})(?:\s*[x×])?\s+(.+)$/i);
  const trail = text.match(/^(.+?)\s+[x×]\s*(\d{1,2})$/i);
  if (lead?.[2]?.trim()) {
    qty = Number(lead[1]);
    name = lead[2].trim();
  } else if (trail?.[1]?.trim()) {
    qty = Number(trail[2]);
    name = trail[1].trim();
  }
  if (name[0] && name[0] === name[0].toLowerCase()) {
    name = name[0].toUpperCase() + name.slice(1);
  }
  return { name: name.slice(0, 80), qty: Math.min(99, Math.max(1, qty)) };
}

export function groupOpenItems(items: Item[]) {
  const open = items.filter((entry) => !entry.checked);
  const done = items.filter((entry) => entry.checked);
  const buckets = new Map<string, Item[]>();
  for (const entry of open) {
    const key = entry.aisle || "General";
    const list = buckets.get(key);
    if (list) list.push(entry);
    else buckets.set(key, [entry]);
  }
  const groups = [...buckets.entries()]
    .sort((a, b) => aisleRank(a[0]) - aisleRank(b[0]))
    .map(([aisle, rows]) => ({ aisle, items: rows }));
  return { groups, done };
}

type ItemDraft = {
  name: string;
  qty: number;
  unit: string;
  aisle: string;
};

type BasketState = {
  lists: StoreList[];
  theme: "dark" | "light";
  shopperName: string;
  showChecked: boolean;
  tab: "lists" | "all";
  setTab: (tab: "lists" | "all") => void;
  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  setShopperName: (name: string) => void;
  setShowChecked: (value: boolean) => void;
  toggleItem: (listId: string, itemId: string) => void;
  addItem: (listId: string, draft: ItemDraft) => void;
  updateItem: (listId: string, itemId: string, patch: Partial<ItemDraft>) => void;
  removeItem: (listId: string, itemId: string) => void;
  addList: (input: { name: string; color: ListColor; icon: ListIcon }) => string | null;
  updateList: (id: string, patch: Partial<Pick<StoreList, "name" | "color" | "icon">>) => void;
  removeList: (id: string) => void;
  moveList: (id: string, dir: -1 | 1) => void;
  reorderTo: (activeId: string, overId: string) => void;
  clearChecked: (listId?: string) => void;
  resetDemo: () => void;
};

export const useBasket = create<BasketState>()(
  persist(
    (set) => ({
      lists: createSeedLists(),
      theme: "dark",
      shopperName: "",
      showChecked: true,
      tab: "lists",
      setTab: (tab) => set({ tab }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setShopperName: (shopperName) => set({ shopperName: shopperName.slice(0, 40) }),
      setShowChecked: (showChecked) => set({ showChecked }),
      toggleItem: (listId, itemId) =>
        set((state) => ({
          lists: state.lists.map((list) =>
            list.id !== listId
              ? list
              : {
                  ...list,
                  items: list.items.map((entry) =>
                    entry.id === itemId ? { ...entry, checked: !entry.checked } : entry,
                  ),
                },
          ),
        })),
      addItem: (listId, draft) =>
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id !== listId) return list;
            const name = draft.name.trim().replace(/\s+/g, " ").slice(0, 80);
            if (!name) return list;
            const qty = Math.min(99, Math.max(1, draft.qty));
            const aisle = draft.aisle || "General";
            const unit = draft.unit.trim().slice(0, 16);
            const existing = list.items.find(
              (entry) => !entry.checked && entry.name.toLowerCase() === name.toLowerCase(),
            );
            if (existing) {
              return {
                ...list,
                items: list.items.map((entry) =>
                  entry.id === existing.id
                    ? { ...entry, qty: Math.min(99, entry.qty + qty), unit: entry.unit || unit }
                    : entry,
                ),
              };
            }
            return {
              ...list,
              items: [
                ...list.items,
                {
                  id: crypto.randomUUID(),
                  name,
                  qty,
                  unit,
                  aisle,
                  checked: false,
                },
              ],
            };
          }),
        })),
      updateItem: (listId, itemId, patch) =>
        set((state) => ({
          lists: state.lists.map((list) =>
            list.id !== listId
              ? list
              : {
                  ...list,
                  items: list.items.map((entry) => {
                    if (entry.id !== itemId) return entry;
                    const name = (patch.name ?? entry.name).trim().replace(/\s+/g, " ").slice(0, 80);
                    return {
                      ...entry,
                      name: name || entry.name,
                      qty: Math.min(99, Math.max(1, patch.qty ?? entry.qty)),
                      unit: (patch.unit ?? entry.unit).trim().slice(0, 16),
                      aisle: patch.aisle ?? entry.aisle,
                    };
                  }),
                },
          ),
        })),
      removeItem: (listId, itemId) =>
        set((state) => ({
          lists: state.lists.map((list) =>
            list.id !== listId
              ? list
              : { ...list, items: list.items.filter((entry) => entry.id !== itemId) },
          ),
        })),
      addList: (input) => {
        const name = input.name.trim().replace(/\s+/g, " ").slice(0, 40);
        if (!name) return null;
        const id = crypto.randomUUID();
        set((state) => ({
          lists: [
            ...state.lists,
            { id, name, color: input.color, icon: input.icon, items: [] },
          ],
        }));
        return id;
      },
      updateList: (id, patch) =>
        set((state) => ({
          lists: state.lists.map((list) => {
            if (list.id !== id) return list;
            const name = patch.name === undefined ? list.name : patch.name.trim().replace(/\s+/g, " ").slice(0, 40);
            return {
              ...list,
              name: name || list.name,
              color: patch.color ?? list.color,
              icon: patch.icon ?? list.icon,
            };
          }),
        })),
      removeList: (id) => set((state) => ({ lists: state.lists.filter((list) => list.id !== id) })),
      moveList: (id, dir) =>
        set((state) => {
          const index = state.lists.findIndex((list) => list.id === id);
          const next = index + dir;
          if (index < 0 || next < 0 || next >= state.lists.length) return state;
          const lists = state.lists.slice();
          const [row] = lists.splice(index, 1);
          if (!row) return state;
          lists.splice(next, 0, row);
          return { lists };
        }),
      reorderTo: (activeId, overId) =>
        set((state) => {
          if (activeId === overId) return state;
          const lists = state.lists.slice();
          const from = lists.findIndex((list) => list.id === activeId);
          const to = lists.findIndex((list) => list.id === overId);
          if (from < 0 || to < 0) return state;
          const [row] = lists.splice(from, 1);
          if (!row) return state;
          lists.splice(to, 0, row);
          return { lists };
        }),
      clearChecked: (listId) =>
        set((state) => ({
          lists: state.lists.map((list) =>
            listId && list.id !== listId
              ? list
              : { ...list, items: list.items.filter((entry) => !entry.checked) },
          ),
        })),
      resetDemo: () => set({ lists: createSeedLists(), tab: "lists" }),
    }),
    {
      name: "basket-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        lists: state.lists,
        theme: state.theme,
        shopperName: state.shopperName,
        showChecked: state.showChecked,
      }),
    },
  ),
);

export const COLOR_BG: Record<ListColor, string> = {
  teal: "bg-teal",
  coral: "bg-coral",
  blue: "bg-blue",
  sage: "bg-sage",
  amber: "bg-amber",
};
