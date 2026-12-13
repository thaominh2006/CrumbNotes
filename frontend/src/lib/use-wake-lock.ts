"use client";

import { useEffect, useState } from "react";

/**
 * Hook giữ màn hình luôn sáng bằng Screen Wake Lock API khi chế độ nấu đang mở.
 */
export function useWakeLock(active: boolean): { isSupported: boolean } {
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    const supported =
      typeof navigator !== "undefined" &&
      "wakeLock" in navigator &&
      typeof navigator.wakeLock?.request === "function";

    const frameId = window.requestAnimationFrame(() => {
      setIsSupported(supported);
    });

    if (!active || !supported) {
      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }

    let isCancelled = false;
    let sentinel: WakeLockSentinel | null = null;

    async function acquireWakeLock() {
      try {
        const nextSentinel = await navigator.wakeLock.request("screen");
        if (isCancelled) {
          await nextSentinel.release().catch(() => {});
          return;
        }
        sentinel = nextSentinel;
      } catch {
        // Bỏ qua âm thầm nếu trình duyệt từ chối Wake Lock.
      }
    }

    void acquireWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !isCancelled) {
        void acquireWakeLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.cancelAnimationFrame(frameId);
      isCancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (sentinel) {
        void sentinel.release().catch(() => {});
        sentinel = null;
      }
    };
  }, [active]);

  return { isSupported };
}
