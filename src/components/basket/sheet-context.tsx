import { createContext, useContext } from "react";

export type SheetRequest =
  | { kind: "settings" }
  | { kind: "profile" }
  | { kind: "new-list" }
  | { kind: "edit-list"; listId: string }
  | { kind: "edit-item"; listId: string; itemId: string };

type SheetApi = {
  open: (sheet: SheetRequest) => void;
  close: () => void;
};

export const SheetContext = createContext<SheetApi | null>(null);

export function useSheets() {
  const api = useContext(SheetContext);
  if (!api) throw new Error("Basket sheets are only available inside the app shell.");
  return api;
}
