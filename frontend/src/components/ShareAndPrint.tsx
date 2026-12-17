"use client";

import { useEffect, useRef, useState } from "react";
import { PrintIcon, ShareIcon } from "@/components/Icons";

interface ShareAndPrintProps {
  title: string;
  showPrint?: boolean;
}

const BUTTON_CLASS =
  "no-print inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]";

/**
 * Nhóm nút chia sẻ (dùng hộp chia sẻ của thiết bị, nếu không có thì chép liên kết) và in công thức.
 */
export function ShareAndPrint({ title, showPrint = true }: ShareAndPrintProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function flash(next: "copied" | "failed") {
    setStatus(next);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setStatus("idle"), 2500);
  }

  async function handleShare() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash("copied");
    } catch {
      flash("failed");
    }
  }

  return (
    <>
      <button type="button" onClick={handleShare} className={BUTTON_CLASS}>
        <ShareIcon width={20} height={20} />
        Chia sẻ
      </button>
      {showPrint ? (
        <button
          type="button"
          onClick={() => window.print()}
          className={BUTTON_CLASS}
        >
          <PrintIcon width={20} height={20} />
          In công thức
        </button>
      ) : null}
      <span role="status" aria-live="polite" className="no-print text-sm text-[var(--foreground-muted)]">
        {status === "copied" ? "Đã chép liên kết." : null}
        {status === "failed" ? "Không chép được liên kết, hãy sao chép từ thanh địa chỉ." : null}
      </span>
    </>
  );
}
