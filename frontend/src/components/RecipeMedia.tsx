import { ViewTransition } from "react";
import { CakeIllustration } from "@/components/CakeIllustration";

interface RecipeMediaProps {
  slug: string;
  title: string;
  thumbnailUrl: string | null;
  className?: string;
  priority?: boolean;
  /** Tắt hiệu ứng bay khi cùng một công thức xuất hiện nhiều lần trên một trang (tên chuyển trang phải duy nhất). */
  morph?: boolean;
}

/**
 * Ảnh đại diện công thức: dùng ảnh thật nếu có, nếu chưa có thì dùng hình minh họa bánh.
 * Bọc trong ViewTransition cùng tên với trang chi tiết để ảnh "bay" mượt khi chuyển trang.
 */
export function RecipeMedia({
  slug,
  title,
  thumbnailUrl,
  className = "aspect-[16/10] w-full",
  priority = false,
  morph = true,
}: RecipeMediaProps) {
  const media = (
    <div className={`overflow-hidden ${className}`}>
        {thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnailUrl}
            alt={`Hình ảnh món ${title}`}
            loading={priority ? "eager" : "lazy"}
            className="card-media h-full w-full object-cover"
          />
        ) : (
          <CakeIllustration title={title} className="card-media h-full w-full" />
        )}
    </div>
  );

  if (!morph) {
    return media;
  }

  return (
    <ViewTransition name={`recipe-media-${slug}`} share="morph" default="none">
      {media}
    </ViewTransition>
  );
}
