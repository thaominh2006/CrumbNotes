"use client";

import { useSyncExternalStore } from "react";

const STORE_EVENT = "cn-store-change";

/**
 * Tạo kho dữ liệu nhỏ lưu trong localStorage, dùng được với useSyncExternalStore
 * và tự đồng bộ giữa các thành phần cũng như giữa các thẻ trình duyệt.
 */
export function createLocalStore<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T
) {
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  function readRaw(): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function getSnapshot(): T {
    const raw = readRaw();
    if (raw === cachedRaw) {
      return cachedValue;
    }
    cachedRaw = raw;
    if (raw === null) {
      cachedValue = fallback;
      return cachedValue;
    }
    try {
      cachedValue = parse(JSON.parse(raw));
    } catch {
      cachedValue = fallback;
    }
    return cachedValue;
  }

  function getServerSnapshot(): T {
    return fallback;
  }

  function subscribe(onChange: () => void): () => void {
    const handler = () => onChange();
    window.addEventListener(STORE_EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(STORE_EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }

  function write(value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Bỏ qua khi trình duyệt chặn lưu trữ: dữ liệu chỉ mất khi tải lại trang.
    }
    window.dispatchEvent(new Event(STORE_EVENT));
  }

  function update(updater: (current: T) => T): void {
    write(updater(getSnapshot()));
  }

  function useStore(): T {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  }

  return { useStore, getSnapshot, write, update };
}
