import { createFileRoute } from "@tanstack/react-router";
import { Chrome } from "@/components/basket/chrome";
import { Composer, ListScreen } from "@/components/basket/list-screen";
import { useBasket } from "@/lib/basket-store";

export const Route = createFileRoute("/list/$listId")({
  component: ListPage,
});

function ListPage() {
  const { listId } = Route.useParams();
  const exists = useBasket((state) => state.lists.some((list) => list.id === listId));
  return (
    <Chrome variant="list" footer={exists ? <Composer listId={listId} /> : undefined}>
      <ListScreen listId={listId} />
    </Chrome>
  );
}
