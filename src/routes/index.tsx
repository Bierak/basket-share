import { createFileRoute } from "@tanstack/react-router";
import { Chrome } from "@/components/basket/chrome";
import { HomeScreen } from "@/components/basket/home-screen";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <Chrome variant="home">
      <HomeScreen />
    </Chrome>
  );
}
