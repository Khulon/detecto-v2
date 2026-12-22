import type { Metadata } from "next";
import { HowToPlayStandalone } from "./HowToPlayStandalone";

export const metadata: Metadata = {
  title: "How to Play Detecto - Instructions",
  alternates: { canonical: "/how-to-play" },
};

export default function HowToPlayPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#3f567b" }}>
      <HowToPlayStandalone />
    </div>
  );
}
