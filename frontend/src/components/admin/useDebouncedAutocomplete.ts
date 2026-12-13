"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hook tìm kiếm gợi ý có debounce (mặc định 300ms), bỏ qua khi chuỗi rỗng hoặc đang gõ IME tiếng Việt,
 * và loại bỏ phản hồi cũ đến sau yêu cầu mới hơn.
 */
export function useDebouncedAutocomplete(
  fetcher: (keyword: string) => Promise<string[]>,
  delayMs = 300
) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isComposingRef = useRef(false);
  const requestCounterRef = useRef(0);
  const isMountedRef = useRef(true);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearPendingTimer();
      requestCounterRef.current += 1;
    };
  }, [clearPendingTimer]);

  const scheduleSearch = useCallback(
    (rawValue: string) => {
      clearPendingTimer();

      if (isComposingRef.current) {
        return;
      }

      const trimmed = rawValue.trim();
      if (!trimmed) {
        requestCounterRef.current += 1;
        return;
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const requestId = ++requestCounterRef.current;

        void fetcherRef
          .current(trimmed)
          .then((results) => {
            if (
              !isMountedRef.current ||
              requestId !== requestCounterRef.current
            ) {
              return;
            }
            setSuggestions(results);
          })
          .catch(() => {
            // Bỏ qua lỗi mạng tạm thời trong lúc gõ gợi ý.
          });
      }, delayMs);
    },
    [clearPendingTimer, delayMs]
  );

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
    clearPendingTimer();
  }, [clearPendingTimer]);

  const handleCompositionEnd = useCallback(
    (value: string) => {
      isComposingRef.current = false;
      scheduleSearch(value);
    },
    [scheduleSearch]
  );

  return {
    suggestions,
    scheduleSearch,
    handleCompositionStart,
    handleCompositionEnd,
  };
}
