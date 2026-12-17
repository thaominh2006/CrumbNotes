import type { Metadata } from "next";
import { Be_Vietnam_Pro, Lora } from "next/font/google";
import { PublicShell } from "@/components/PublicShell";
import { PREFERENCES_INIT_SCRIPT } from "@/lib/reading-preferences";
import { getMetadataBase } from "@/lib/site";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "Crumb Notes | Công thức làm bánh dễ làm theo",
    template: "%s | Crumb Notes",
  },
  description:
    "Crumb Notes tổng hợp công thức làm bánh tại nhà dễ làm theo với định lượng rõ ràng và hướng dẫn từng bước.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${lora.variable} h-full`}
    >
      <head>
        <noscript>
          <style>{".reveal{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <script
          dangerouslySetInnerHTML={{ __html: PREFERENCES_INIT_SCRIPT }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:font-semibold focus:text-[var(--accent-contrast)]"
        >
          Bỏ qua đến nội dung chính
        </a>
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
