"use client";

import { useEffect, useRef, useState } from "react";
import {
  FONT_SIZE_OPTIONS,
  FONT_SIZE_STORAGE_KEY,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  type FontSizePreference,
  type ThemePreference,
} from "@/lib/reading-preferences";

function isFontSizePreference(value: unknown): value is FontSizePreference {
  return value === "normal" || value === "large" || value === "xlarge";
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function readStoredFontSize(): FontSizePreference {
  try {
    const stored = window.localStorage.getItem(FONT_SIZE_STORAGE_KEY);
    if (isFontSizePreference(stored)) {
      return stored;
    }
  } catch {
    // Bỏ qua khi localStorage không khả dụng.
  }
  const attr = document.documentElement.dataset.fontSize;
  return isFontSizePreference(attr) ? attr : "normal";
}

function readStoredTheme(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(stored)) {
      return stored;
    }
  } catch {
    // Bỏ qua khi localStorage không khả dụng.
  }
  const attr = document.documentElement.dataset.theme;
  return isThemePreference(attr) ? attr : "system";
}

function applyFontSizePreference(nextSize: FontSizePreference): void {
  document.documentElement.setAttribute("data-font-size", nextSize);
  try {
    window.localStorage.setItem(FONT_SIZE_STORAGE_KEY, nextSize);
  } catch {
    // Bỏ qua khi localStorage không khả dụng.
  }
}

function applyThemePreference(nextTheme: ThemePreference): void {
  document.documentElement.setAttribute("data-theme", nextTheme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Bỏ qua khi localStorage không khả dụng.
  }
}

/**
 * Nút và hộp thoại chọn cỡ chữ cùng giao diện hiển thị trên các trang công khai.
 */
export function ReadingPreferences() {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [fontSize, setFontSize] = useState<FontSizePreference>("normal");
  const [theme, setTheme] = useState<ThemePreference>("system");

  useEffect(() => {
    const initialFont = readStoredFontSize();
    const initialTheme = readStoredTheme();
    document.documentElement.dataset.fontSize = initialFont;
    document.documentElement.dataset.theme = initialTheme;
    // Đồng bộ lựa chọn từ localStorage sau khi mount để tránh sai lệch hydration trên máy chủ.
    const frameId = window.requestAnimationFrame(() => {
      setFontSize(initialFont);
      setTheme(initialTheme);
    });
    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (theme !== "system" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      document.documentElement.dataset.theme = "system";
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [theme]);

  function openPanel() {
    setIsOpen(true);
    dialogRef.current?.showModal();
  }

  function closePanel() {
    dialogRef.current?.close();
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleFontSizeChange(nextSize: FontSizePreference) {
    setFontSize(nextSize);
    applyFontSizePreference(nextSize);
  }

  function handleThemeChange(nextTheme: ThemePreference) {
    setTheme(nextTheme);
    applyThemePreference(nextTheme);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openPanel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="reading-preferences-dialog"
        className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
      >
        Hiển thị
      </button>

      <dialog
        ref={dialogRef}
        id="reading-preferences-dialog"
        aria-labelledby="reading-preferences-title"
        onCancel={(event) => {
          event.preventDefault();
          closePanel();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closePanel();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--foreground)] shadow-xl backdrop:bg-black/55"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--divider-soft)] pb-3">
            <h2 id="reading-preferences-title" className="text-xl font-bold">
              Tùy chỉnh hiển thị
            </h2>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Đóng bảng tùy chỉnh hiển thị"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-1.5 text-base font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            >
              Đóng
            </button>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-base font-bold text-[var(--foreground)]">
              Cỡ chữ
            </legend>
            <div className="grid grid-cols-3 gap-2.5">
              {FONT_SIZE_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`pref-font-${option.value}`}
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--accent)] has-[:focus-visible]:outline-offset-2 ${
                    fontSize === option.value
                      ? "border-[var(--accent)] bg-[var(--surface-muted)] text-[var(--accent-text)] font-bold"
                      : "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <input
                    id={`pref-font-${option.value}`}
                    type="radio"
                    name="reading-font-size"
                    value={option.value}
                    checked={fontSize === option.value}
                    onChange={() => handleFontSizeChange(option.value)}
                    className="sr-only"
                  />
                  <span className="text-base">{option.label}</span>
                  <span className="text-xs text-[var(--foreground-muted)]">
                    {option.description}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-base font-bold text-[var(--foreground)]">
              Giao diện
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {THEME_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`pref-theme-${option.value}`}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-center text-base transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--accent)] has-[:focus-visible]:outline-offset-2 ${
                    theme === option.value
                      ? "border-[var(--accent)] bg-[var(--surface-muted)] text-[var(--accent-text)] font-bold"
                      : "border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <input
                    id={`pref-theme-${option.value}`}
                    type="radio"
                    name="reading-theme"
                    value={option.value}
                    checked={theme === option.value}
                    onChange={() => handleThemeChange(option.value)}
                    className="sr-only"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </dialog>
    </>
  );
}
