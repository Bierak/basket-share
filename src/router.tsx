import { createRouter } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { previewPathRewrite } from "@/lib/preview-path-prefix";
import { routeTree } from "./routeTree.gen";

function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-6 text-center text-fg">
      <div>
        <h1 className="font-serif text-4xl">Not on the list</h1>
        <p className="mt-2 text-muted">That page isn’t in Basket.</p>
        <Link to="/" className="mt-6 inline-flex min-h-11 items-center text-mint">
          Back to lists
        </Link>
      </div>
    </main>
  );
}

export function getRouter() {
  return createRouter({
    routeTree,
    rewrite: previewPathRewrite(),
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: NotFound,
  });
}
