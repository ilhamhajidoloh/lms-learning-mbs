"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

const CHANNEL_NAME = "lms-quiz-sync";
const STORAGE_KEY = "lms-quiz-sync";

export function notifyQuizTabSaved() {
  if (typeof window === "undefined") return;
  try {
    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: "quiz-updated", at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts.
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors.
  }
}

export function subscribeQuizTabSync(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  let ch: BroadcastChannel | null = null;
  try {
    if ("BroadcastChannel" in window) {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = (event) => {
        if (event.data?.type === "quiz-updated") onUpdate();
      };
    }
  } catch {
    ch = null;
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) onUpdate();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener("storage", onStorage);
    ch?.close();
  };
}

export function closeOrRedirectQuizTab(fallbackUrl: string, router: AppRouterInstance) {
  if (typeof window !== "undefined") {
    window.close();
    if (!window.closed) {
      router.push(fallbackUrl);
    }
    return;
  }
  router.push(fallbackUrl);
}
