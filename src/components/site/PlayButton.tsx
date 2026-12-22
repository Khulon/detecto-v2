"use client";

import { useRouter } from "next/navigation";
import { markSessionStarted } from "@/lib/client/storage";

export function PlayButton({ className, children }: { className: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        markSessionStarted();
        router.push("/");
      }}
    >
      {children}
    </button>
  );
}
