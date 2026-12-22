"use client";

import { useRouter } from "next/navigation";
import { HowToPlayModal } from "@/components/modals/HowToPlayModal";

/** The rules shown as an always-open modal; closing goes to the game. */
export function HowToPlayStandalone() {
  const router = useRouter();
  return <HowToPlayModal open inline onClose={() => router.push("/")} />;
}
