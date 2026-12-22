import type { Metadata } from "next";
import { GameScreen } from "@/components/game/GameScreen";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <GameScreen />;
}
