"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";

/** A ref that always holds the latest value, for use in callbacks and timers. */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

const noopSubscribe = () => () => {};

/** Reads a browser-only value without a hydration mismatch (server gets `serverValue`). */
export function useBrowserValue<T>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, read, () => serverValue);
}
