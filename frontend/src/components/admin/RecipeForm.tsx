"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useDebouncedAutocomplete } from "@/components/admin/useDebouncedAutocomplete";
import {
  saveRecipeAction,
  searchIngredientsAction,
} from "@/lib/admin-actions";
import type {
  AdminRecipeDetail,
  RecipeUpsertPayload,
} from "@/lib/admin-types";
import {
  DIFFICULTY_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
  UNIT_LABELS,
} from "@/lib/labels";
import type {
  Category,
  Difficulty,
  IngredientUnit,
  RecipeOrigin,
  RecipeStatus,
} from "@/lib/types";

interface RecipeFormProps {
  mode: "create" | "edit";
  categories: Category[];
  availableTags: string[];
  initialRecipe?: AdminRecipeDetail;
}

interface IngredientDraft {
  key: string;
  ingredientName: string;
  amount: string;
  unit: IngredientUnit;
  note: string;
  groupName: string;
}

interface StepDraft {
  key: string;
  content: string;
  imageUrl: string;
  videoStartSecond: string;
  timerSeconds: string;
}

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const UNIT_OPTIONS: IngredientUnit[] = [
  "G",
  "ML",
  "PIECE",
  "TBSP",
  "TSP",
  "CUP",
  "PINCH",
];

let clientKeyCounter = 0;

function createClientKey(prefix: string): string {
  clientKeyCounter += 1;
  return `${prefix}-${clientKeyCounter}`;
}

function createEmptyIngredient(): IngredientDraft {
  return {
    key: createClientKey("ing"),
    ingredientName: "",
    amount: "",
    unit: "G",
    note: "",
    groupName: "",
  };
}

function createEmptyStep(): StepDraft {
  return {
    key: createClientKey("step"),
    content: "",
    imageUrl: "",
    videoStartSecond: "",
    timerSeconds: "",
  };
}

/**
 * Biểu mẫu dùng chung cho tạo mới và chỉnh sửa công thức làm bánh trong trang quản trị.
 */
export function RecipeForm({
  mode,
  categories,
  availableTags,
  initialRecipe,
}: RecipeFormProps) {
  const router = useRouter();
  const alertRef = useRef<HTMLDivElement | null>(null);
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialRecipe?.title ?? "");
  const [slug, setSlug] = useState(initialRecipe?.slug ?? "");
  const [description, setDescription] = useState(
    initialRecipe?.description ?? ""
  );
  const [origin, setOrigin] = useState<RecipeOrigin>(
    initialRecipe?.origin ?? "VIET_NAM"
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initialRecipe?.difficulty ?? "EASY"
  );
  const [prepMinutes, setPrepMinutes] = useState(
    String(initialRecipe?.prepMinutes ?? 15)
  );
  const [bakeMinutes, setBakeMinutes] = useState(
    String(initialRecipe?.bakeMinutes ?? 30)
  );
  const [baseServings, setBaseServings] = useState(
    String(initialRecipe?.baseServings ?? 4)
  );
  const [needsOven, setNeedsOven] = useState(initialRecipe?.needsOven ?? true);
  const [videoUrl, setVideoUrl] = useState(initialRecipe?.videoUrl ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialRecipe?.thumbnailUrl ?? ""
  );
  const [status, setStatus] = useState<RecipeStatus>(
    initialRecipe?.status ?? "DRAFT"
  );

  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>(
    initialRecipe?.categoryIds ?? []
  );
  const [tags, setTags] = useState<string[]>(initialRecipe?.tagNames ?? []);
  const [tagInput, setTagInput] = useState("");

  const [ingredients, setIngredients] = useState<IngredientDraft[]>(() => {
    if (initialRecipe && initialRecipe.ingredients.length > 0) {
      return initialRecipe.ingredients.map((item) => ({
        key: createClientKey("ing"),
        ingredientName: item.ingredientName,
        amount: String(item.amount),
        unit: item.unit,
        note: item.note ?? "",
        groupName: item.groupName ?? "",
      }));
    }
    return [createEmptyIngredient()];
  });

  const [steps, setSteps] = useState<StepDraft[]>(() => {
    if (initialRecipe && initialRecipe.steps.length > 0) {
      return initialRecipe.steps.map((step) => ({
        key: createClientKey("step"),
        content: step.content,
        imageUrl: step.imageUrl ?? "",
        videoStartSecond:
          step.videoStartSecond !== null ? String(step.videoStartSecond) : "",
        timerSeconds:
          step.timerSeconds !== null ? String(step.timerSeconds) : "",
      }));
    }
    return [createEmptyStep()];
  });

  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const isTagComposingRef = useRef(false);
  const isSavingRef = useRef(false);

  const snapshot = JSON.stringify({
    title,
    slug,
    description,
    origin,
    difficulty,
    prepMinutes,
    bakeMinutes,
    baseServings,
    needsOven,
    videoUrl,
    thumbnailUrl,
    status,
    categories: [...selectedCategoryIds].sort((a, b) => a - b),
    tags,
    ingredients: ingredients.map((row) => [
      row.ingredientName,
      row.amount,
      row.unit,
      row.note,
      row.groupName,
    ]),
    steps: steps.map((row) => [
      row.content,
      row.imageUrl,
      row.videoStartSecond,
      row.timerSeconds,
    ]),
  });
  const [initialSnapshot] = useState(snapshot);
  const isDirty = snapshot !== initialSnapshot;

  useEffect(() => {
    if (!isDirty) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (isSavingRef.current) {
        return;
      }
      event.preventDefault();
      event.returnValue = "";
    }

    function handleClick(event: MouseEvent) {
      if (isSavingRef.current || event.defaultPrevented) {
        return;
      }
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const anchor = target.closest("a");
      if (!anchor || anchor.target === "_blank") {
        return;
      }
      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) {
        return;
      }
      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }
      const confirmed = window.confirm(
        "Bạn có thay đổi chưa lưu. Rời khỏi trang này sẽ mất các thay đổi đó. Vẫn rời khỏi?"
      );
      if (!confirmed) {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isDirty]);

  const filledIngredientCount = ingredients.filter((row) =>
    row.ingredientName.trim()
  ).length;
  const filledStepCount = steps.filter((row) => row.content.trim()).length;
  const requiredChecks = [
    { ok: title.trim().length > 0, label: "Có tiêu đề" },
    {
      ok: filledIngredientCount > 0,
      label: "Có ít nhất 1 nguyên liệu (bắt buộc để đăng)",
    },
    {
      ok: filledStepCount > 0,
      label: "Có ít nhất 1 bước thực hiện (bắt buộc để đăng)",
    },
  ];
  const recommendedChecks = [
    { ok: thumbnailUrl.trim().length > 0, label: "Có ảnh đại diện" },
    {
      ok: description.trim().length >= 30,
      label: "Mô tả có ít nhất 30 ký tự",
    },
    {
      ok: selectedCategoryIds.length > 0,
      label: "Thuộc ít nhất 1 danh mục",
    },
    {
      ok: (Number(prepMinutes) || 0) + (Number(bakeMinutes) || 0) > 0,
      label: "Có thời gian chuẩn bị hoặc nướng lớn hơn 0",
    },
    { ok: tags.length > 0, label: "Có ít nhất 1 thẻ" },
    {
      ok: filledIngredientCount >= 3,
      label: "Có từ 3 nguyên liệu trở lên",
    },
    { ok: filledStepCount >= 3, label: "Có từ 3 bước trở lên" },
  ];
  const optionalChecks = [
    {
      ok: videoUrl.trim().length > 0,
      label: "Có video hướng dẫn (không bắt buộc)",
    },
    {
      ok: steps.some((row) => row.timerSeconds.trim().length > 0),
      label: "Có ít nhất một bước đặt gợi ý hẹn giờ (không bắt buộc)",
    },
  ];
  const missingRequired = requiredChecks.filter((item) => !item.ok);
  const missingRecommended = recommendedChecks.filter((item) => !item.ok);

  const fetchIngredientSuggestions = useCallback(async (keyword: string) => {
    const result = await searchIngredientsAction(keyword);
    return result.ok && result.data ? result.data : [];
  }, []);

  const {
    suggestions: ingredientSuggestions,
    scheduleSearch: scheduleIngredientSearch,
    handleCompositionStart: handleIngredientCompositionStart,
    handleCompositionEnd: handleIngredientCompositionEnd,
  } = useDebouncedAutocomplete(fetchIngredientSuggestions, 300);

  const filterTagSuggestions = useCallback(
    async (keyword: string) => {
      const normalized = keyword.toLowerCase();
      return availableTags.filter((tag) =>
        tag.toLowerCase().includes(normalized)
      );
    },
    [availableTags]
  );

  const {
    suggestions: debouncedTagMatches,
    scheduleSearch: scheduleTagSearch,
    handleCompositionStart: handleTagCompositionStart,
    handleCompositionEnd: handleTagCompositionEnd,
  } = useDebouncedAutocomplete(filterTagSuggestions, 300);

  function showErrors(errors: string[]) {
    setFormErrors(errors);
    requestAnimationFrame(() => {
      alertRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  function toggleCategory(categoryId: number) {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  }

  function addTagFromValue(rawValue: string) {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      return;
    }
    if (trimmed.length > 100) {
      showErrors(["Mỗi thẻ không được vượt quá 100 ký tự"]);
      return;
    }
    if (tags.length >= 20) {
      showErrors(["Mỗi công thức chỉ được gắn tối đa 20 thẻ"]);
      return;
    }
    const exists = tags.some(
      (existing) => existing.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      setTags((prev) => [...prev, trimmed]);
    }
    setTagInput("");
    scheduleTagSearch("");
  }

  function handleTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (
      event.key === "Enter" &&
      !isTagComposingRef.current &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      addTagFromValue(tagInput);
    }
  }

  function removeTag(tagToRemove: string) {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  }

  function updateIngredient(
    key: string,
    field: keyof Omit<IngredientDraft, "key">,
    value: string
  ) {
    setIngredients((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row))
    );
    if (field === "ingredientName") {
      scheduleIngredientSearch(value);
    }
  }

  function moveIngredient(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= ingredients.length) {
      return;
    }
    setIngredients((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }

  function removeIngredient(key: string) {
    setIngredients((prev) => prev.filter((row) => row.key !== key));
  }

  function updateStep(
    key: string,
    field: keyof Omit<StepDraft, "key">,
    value: string
  ) {
    setSteps((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row))
    );
  }

  function moveStep(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= steps.length) {
      return;
    }
    setSteps((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }

  function removeStep(key: string) {
    setSteps((prev) => prev.filter((row) => row.key !== key));
  }

  async function uploadImageFile(
    file: File,
    targetKey: string,
    onSuccess: (url: string) => void
  ) {
    setUploadError(null);

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError("Tệp ảnh vượt quá dung lượng cho phép (tối đa 5 MB)");
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setUploadError("Chỉ hỗ trợ tệp ảnh định dạng JPEG, PNG hoặc WebP");
      return;
    }

    const body = new FormData();
    body.append("file", file);

    setUploadingTarget(targetKey);
    try {
      const response = await fetch("/admin/api/upload", {
        method: "POST",
        body,
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = (await response.json()) as { url?: string; message?: string };
      if (!response.ok || !data.url) {
        setUploadError(data.message ?? "Không thể tải ảnh lên");
        return;
      }

      onSuccess(data.url);
    } catch {
      setUploadError("Không thể kết nối để tải ảnh lên. Vui lòng thử lại.");
    } finally {
      setUploadingTarget(null);
    }
  }

  function handleThumbnailFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    void uploadImageFile(file, "thumbnail", (url) => setThumbnailUrl(url));
  }

  function handleStepFileChange(
    stepKey: string,
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    void uploadImageFile(file, stepKey, (url) =>
      updateStep(stepKey, "imageUrl", url)
    );
  }

  function validateAndBuildPayload(): {
    errors: string[];
    payload: RecipeUpsertPayload | null;
  } {
    const errors: string[] = [];

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      errors.push("Tiêu đề công thức không được để trống");
    } else if (trimmedTitle.length > 200) {
      errors.push("Tiêu đề công thức tối đa 200 ký tự");
    }

    const trimmedSlug = slug.trim();
    if (trimmedSlug.length > 220) {
      errors.push("Slug công thức tối đa 220 ký tự");
    } else if (trimmedSlug && !SLUG_REGEX.test(trimmedSlug)) {
      errors.push(
        "Slug chỉ được gồm chữ thường không dấu, số và dấu gạch ngang"
      );
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length > 5000) {
      errors.push("Mô tả công thức tối đa 5000 ký tự");
    }

    const parsedPrep = Number(prepMinutes);
    if (
      prepMinutes.trim() === "" ||
      !Number.isInteger(parsedPrep) ||
      parsedPrep < 0 ||
      parsedPrep > 1440
    ) {
      errors.push("Thời gian chuẩn bị phải là số nguyên từ 0 đến 1440 phút");
    }

    const parsedBake = Number(bakeMinutes);
    if (
      bakeMinutes.trim() === "" ||
      !Number.isInteger(parsedBake) ||
      parsedBake < 0 ||
      parsedBake > 1440
    ) {
      errors.push("Thời gian nướng phải là số nguyên từ 0 đến 1440 phút");
    }

    const parsedServings = Number(baseServings);
    if (
      baseServings.trim() === "" ||
      !Number.isInteger(parsedServings) ||
      parsedServings < 1 ||
      parsedServings > 100
    ) {
      errors.push("Số khẩu phần gốc phải là số nguyên từ 1 đến 100");
    }

    const trimmedThumbnail = thumbnailUrl.trim();
    if (trimmedThumbnail.length > 500) {
      errors.push("Đường dẫn ảnh đại diện tối đa 500 ký tự");
    }

    const trimmedVideo = videoUrl.trim();
    if (trimmedVideo.length > 500) {
      errors.push("Đường dẫn video tối đa 500 ký tự");
    } else if (trimmedVideo && !/^https?:\/\/.+$/i.test(trimmedVideo)) {
      errors.push("Đường dẫn video phải bắt đầu bằng http:// hoặc https://");
    }

    if (tags.length > 20) {
      errors.push("Mỗi công thức chỉ được gắn tối đa 20 thẻ");
    }

    const parsedIngredients = ingredients.map((row, index) => {
      const rowLabel = `Nguyên liệu dòng ${index + 1}`;
      const name = row.ingredientName.trim();
      if (!name) {
        errors.push(`${rowLabel}: tên nguyên liệu không được để trống`);
      } else if (name.length > 150) {
        errors.push(`${rowLabel}: tên nguyên liệu tối đa 150 ký tự`);
      }

      const amount = Number(row.amount);
      if (
        row.amount.trim() === "" ||
        Number.isNaN(amount) ||
        amount <= 0 ||
        amount > 99999999.99
      ) {
        errors.push(
          `${rowLabel}: định lượng phải lớn hơn 0 và tối đa 99999999.99`
        );
      }

      const note = row.note.trim();
      if (note.length > 255) {
        errors.push(`${rowLabel}: ghi chú tối đa 255 ký tự`);
      }

      const groupName = row.groupName.trim();
      if (groupName.length > 100) {
        errors.push(`${rowLabel}: tên nhóm tối đa 100 ký tự`);
      }

      return {
        ingredientName: name,
        amount,
        unit: row.unit,
        note: note || null,
        groupName: groupName || null,
      };
    });

    const parsedSteps = steps.map((row, index) => {
      const stepLabel = `Bước ${index + 1}`;
      const content = row.content.trim();
      if (!content) {
        errors.push(`${stepLabel}: nội dung bước không được để trống`);
      } else if (content.length > 5000) {
        errors.push(`${stepLabel}: nội dung bước tối đa 5000 ký tự`);
      }

      const imageUrl = row.imageUrl.trim();
      if (imageUrl.length > 500) {
        errors.push(`${stepLabel}: đường dẫn ảnh tối đa 500 ký tự`);
      }

      let videoStartSecond: number | null = null;
      if (row.videoStartSecond.trim() !== "") {
        const parsed = Number(row.videoStartSecond);
        if (!Number.isInteger(parsed) || parsed < 0) {
          errors.push(
            `${stepLabel}: mốc giây video phải là số nguyên lớn hơn hoặc bằng 0`
          );
        } else {
          videoStartSecond = parsed;
        }
      }

      let timerSeconds: number | null = null;
      if (row.timerSeconds.trim() !== "") {
        const parsed = Number(row.timerSeconds);
        if (!Number.isInteger(parsed) || parsed < 0) {
          errors.push(
            `${stepLabel}: thời gian hẹn giờ phải là số nguyên lớn hơn hoặc bằng 0`
          );
        } else {
          timerSeconds = parsed;
        }
      }

      return {
        content,
        imageUrl: imageUrl || null,
        videoStartSecond,
        timerSeconds,
      };
    });

    if (
      status === "PUBLISHED" &&
      (parsedIngredients.length === 0 || parsedSteps.length === 0)
    ) {
      errors.push(
        "Công thức xuất bản phải có ít nhất 1 nguyên liệu và 1 bước thực hiện"
      );
    }

    if (errors.length > 0) {
      return { errors, payload: null };
    }

    return {
      errors: [],
      payload: {
        title: trimmedTitle,
        slug: trimmedSlug || null,
        description: trimmedDescription || null,
        origin,
        difficulty,
        prepMinutes: parsedPrep,
        bakeMinutes: parsedBake,
        baseServings: parsedServings,
        needsOven,
        thumbnailUrl: trimmedThumbnail || null,
        videoUrl: trimmedVideo || null,
        status,
        categoryIds: selectedCategoryIds,
        tagNames: tags,
        ingredients: parsedIngredients,
        steps: parsedSteps,
      },
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormErrors([]);

    const { errors, payload } = validateAndBuildPayload();
    if (errors.length > 0 || !payload) {
      showErrors(errors);
      return;
    }

    if (status === "PUBLISHED" && missingRecommended.length > 0) {
      const confirmed = window.confirm(
        `Công thức còn ${missingRecommended.length} mục nên bổ sung trước khi đăng:\n- ${missingRecommended
          .map((item) => item.label)
          .join("\n- ")}\n\nVẫn lưu và đăng công thức này?`
      );
      if (!confirmed) {
        return;
      }
    }

    isSavingRef.current = true;
    startTransition(async () => {
      const result = await saveRecipeAction(
        mode === "edit" && initialRecipe ? initialRecipe.id : null,
        payload
      );
      if (!result.ok) {
        isSavingRef.current = false;
        showErrors([result.message ?? "Không thể lưu công thức"]);
      }
    });
  }

  const tagSource =
    tagInput.trim().length > 0 && debouncedTagMatches.length > 0
      ? debouncedTagMatches
      : availableTags;
  const unusedSuggestedTags = tagSource.filter(
    (candidate) =>
      !tags.some(
        (existing) => existing.toLowerCase() === candidate.toLowerCase()
      )
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div ref={alertRef}>
        {formErrors.length > 0 ? (
          <div
            role="alert"
            className="rounded-2xl border border-[#d69e8e] bg-[#fff5f2] p-5 text-[#5f1d10]"
          >
            <h2 className="text-lg font-bold">
              Vui lòng kiểm tra lại thông tin công thức
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-base">
              {formErrors.map((err, idx) => (
                <li key={`${err}-${idx}`}>{err}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {uploadError ? (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-[#d69e8e] bg-[#fff5f2] p-4 text-base font-medium text-[#5f1d10]"
          >
            {uploadError}
          </div>
        ) : null}
      </div>

      <section className="space-y-5 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold text-[#2a1e17]">Thông tin chung</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="recipe-title"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Tiêu đề công thức *
            </label>
            <input
              id="recipe-title"
              type="text"
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="recipe-slug"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Slug URL (tùy chọn)
            </label>
            <input
              id="recipe-slug"
              type="text"
              maxLength={220}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="vi-du-banh-bong-lan"
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
            <p className="mt-1 text-sm text-[#5c4638]">
              Để trống để hệ thống tự tạo slug từ tiêu đề khi lưu mới hoặc giữ
              nguyên slug cũ khi cập nhật.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="recipe-description"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Mô tả ngắn
            </label>
            <textarea
              id="recipe-description"
              rows={3}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2.5 text-base text-[#2a1e17]"
            />
          </div>

          <div>
            <label
              htmlFor="recipe-origin"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Nguồn gốc *
            </label>
            <select
              id="recipe-origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value as RecipeOrigin)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            >
              <option value="VIET_NAM">{ORIGIN_LABELS.VIET_NAM}</option>
              <option value="QUOC_TE">{ORIGIN_LABELS.QUOC_TE}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="recipe-difficulty"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Độ khó *
            </label>
            <select
              id="recipe-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            >
              <option value="EASY">{DIFFICULTY_LABELS.EASY}</option>
              <option value="MEDIUM">{DIFFICULTY_LABELS.MEDIUM}</option>
              <option value="HARD">{DIFFICULTY_LABELS.HARD}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="recipe-prep-minutes"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Thời gian chuẩn bị (phút) *
            </label>
            <input
              id="recipe-prep-minutes"
              type="number"
              min={0}
              max={1440}
              value={prepMinutes}
              onChange={(e) => setPrepMinutes(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div>
            <label
              htmlFor="recipe-bake-minutes"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Thời gian nướng / chế biến (phút) *
            </label>
            <input
              id="recipe-bake-minutes"
              type="number"
              min={0}
              max={1440}
              value={bakeMinutes}
              onChange={(e) => setBakeMinutes(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div>
            <label
              htmlFor="recipe-base-servings"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Số khẩu phần gốc (1 - 100) *
            </label>
            <input
              id="recipe-base-servings"
              type="number"
              min={1}
              max={100}
              value={baseServings}
              onChange={(e) => setBaseServings(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>

          <div className="flex items-end">
            <label
              htmlFor="recipe-needs-oven"
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base font-medium text-[#2a1e17]"
            >
              <input
                id="recipe-needs-oven"
                type="checkbox"
                checked={needsOven}
                onChange={(e) => setNeedsOven(e.target.checked)}
                className="h-5 w-5 accent-[#8b3e13]"
              />
              <span>Cần lò nướng</span>
            </label>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="recipe-video-url"
              className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
            >
              Đường dẫn video hướng dẫn (tùy chọn)
            </label>
            <input
              id="recipe-video-url"
              type="url"
              maxLength={500}
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold text-[#2a1e17]">Ảnh đại diện</h2>

        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="recipe-thumbnail-upload"
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#8b3e13] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
          >
            {uploadingTarget === "thumbnail"
              ? "Đang tải ảnh lên..."
              : "Tải ảnh đại diện (JPEG/PNG/WebP, tối đa 5 MB)"}
          </label>
          <input
            id="recipe-thumbnail-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploadingTarget !== null}
            onChange={handleThumbnailFileChange}
            className="sr-only"
          />

          {thumbnailUrl ? (
            <button
              type="button"
              onClick={() => setThumbnailUrl("")}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#c97a6d] bg-[#fff5f2] px-4 py-2 text-base font-semibold text-[#7a1e12] hover:bg-[#fde4dc]"
            >
              Xóa ảnh đại diện
            </button>
          ) : null}
        </div>

        {thumbnailUrl ? (
          <div className="overflow-hidden rounded-2xl border border-[#e4d4c2] bg-[#fdf8f2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt="Xem trước ảnh đại diện công thức"
              loading="lazy"
              className="aspect-[16/9] w-full max-w-md object-cover"
            />
          </div>
        ) : (
          <p className="text-sm text-[#5c4638]">Chưa chọn ảnh đại diện.</p>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold text-[#2a1e17]">Danh mục</h2>
        {categories.length === 0 ? (
          <p className="text-base text-[#5c4638]">
            Chưa có danh mục nào. Bạn có thể tạo tại mục Danh mục.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <label
                key={category.id}
                htmlFor={`category-checkbox-${category.id}`}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base font-medium text-[#2a1e17]"
              >
                <input
                  id={`category-checkbox-${category.id}`}
                  type="checkbox"
                  checked={selectedCategoryIds.includes(category.id)}
                  onChange={() => toggleCategory(category.id)}
                  className="h-5 w-5 accent-[#8b3e13]"
                />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[#2a1e17]">Thẻ gắn nhãn</h2>
          <span className="text-sm text-[#5c4638]">{tags.length} / 20 thẻ</span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="recipe-tag-input" className="sr-only">
              Nhập tên thẻ mới
            </label>
            <input
              id="recipe-tag-input"
              type="text"
              maxLength={100}
              list="admin-tag-suggestions"
              value={tagInput}
              onChange={(e) => {
                setTagInput(e.target.value);
                scheduleTagSearch(e.target.value);
              }}
              onCompositionStart={() => {
                isTagComposingRef.current = true;
                handleTagCompositionStart();
              }}
              onCompositionEnd={(e) => {
                isTagComposingRef.current = false;
                handleTagCompositionEnd(e.currentTarget.value);
              }}
              onKeyDown={handleTagKeyDown}
              placeholder="Nhập tên thẻ rồi nhấn Thêm thẻ..."
              className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
            />
            <datalist id="admin-tag-suggestions">
              {unusedSuggestedTags.map((tag) => (
                <option key={tag} value={tag} />
              ))}
            </datalist>
          </div>
          <button
            type="button"
            onClick={() => addTagFromValue(tagInput)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#8b3e13] bg-[#fdf8f2] px-5 py-2 text-base font-semibold text-[#8b3e13] hover:bg-[#f5ebe0]"
          >
            Thêm thẻ
          </button>
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-2 rounded-full border border-[#d8b496] bg-[#f5ebe0] pl-3.5 pr-1.5 py-1 text-sm font-semibold text-[#6f300d]"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`Xóa thẻ ${tag}`}
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full px-2 text-sm font-bold text-[#7a1e12] hover:bg-[#fde4dc]"
                >
                  Xóa
                </button>
              </span>
            ))}
          </div>
        ) : null}

        {unusedSuggestedTags.length > 0 ? (
          <div className="space-y-2 border-t border-[#f0e3d4] pt-3">
            <p className="text-sm font-medium text-[#5c4638]">
              Gợi ý thẻ có sẵn:
            </p>
            <div className="flex flex-wrap gap-2">
              {unusedSuggestedTags.slice(0, 12).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addTagFromValue(tag)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#e4d4c2] bg-[#fdf8f2] px-3.5 py-1.5 text-sm font-medium text-[#2a1e17] hover:border-[#8b3e13] hover:bg-[#f5ebe0]"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#2a1e17]">Nguyên liệu</h2>
          <button
            type="button"
            onClick={() =>
              setIngredients((prev) => [...prev, createEmptyIngredient()])
            }
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#8b3e13] bg-[#fdf8f2] px-4 py-2 text-base font-semibold text-[#8b3e13] hover:bg-[#f5ebe0]"
          >
            Thêm nguyên liệu
          </button>
        </div>

        <datalist id="admin-ingredient-suggestions">
          {ingredientSuggestions.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>

        {ingredients.length === 0 ? (
          <p className="text-base text-[#5c4638]">
            Chưa có dòng nguyên liệu nào. Nhấn &quot;Thêm nguyên liệu&quot; để
            bắt đầu.
          </p>
        ) : (
          <div className="space-y-4">
            {ingredients.map((row, index) => (
              <div
                key={row.key}
                className="space-y-3 rounded-xl border border-[#e4d4c2] bg-[#fdf8f2] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#6f300d]">
                    Nguyên liệu #{index + 1}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveIngredient(index, -1)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3 py-1.5 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0] disabled:opacity-45"
                    >
                      Lên
                    </button>
                    <button
                      type="button"
                      disabled={index === ingredients.length - 1}
                      onClick={() => moveIngredient(index, 1)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3 py-1.5 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0] disabled:opacity-45"
                    >
                      Xuống
                    </button>
                    <button
                      type="button"
                      onClick={() => removeIngredient(row.key)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#c97a6d] bg-[#fff5f2] px-3 py-1.5 text-sm font-semibold text-[#7a1e12] hover:bg-[#fde4dc]"
                    >
                      Xóa dòng
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                  <div className="lg:col-span-2">
                    <label
                      htmlFor={`ing-name-${row.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Tên nguyên liệu *
                    </label>
                    <input
                      id={`ing-name-${row.key}`}
                      type="text"
                      maxLength={150}
                      list="admin-ingredient-suggestions"
                      value={row.ingredientName}
                      onChange={(e) =>
                        updateIngredient(
                          row.key,
                          "ingredientName",
                          e.target.value
                        )
                      }
                      onCompositionStart={handleIngredientCompositionStart}
                      onCompositionEnd={(e) =>
                        handleIngredientCompositionEnd(e.currentTarget.value)
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`ing-amount-${row.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Số lượng *
                    </label>
                    <input
                      id={`ing-amount-${row.key}`}
                      type="number"
                      step="0.01"
                      min="0.01"
                      max="99999999.99"
                      value={row.amount}
                      onChange={(e) =>
                        updateIngredient(row.key, "amount", e.target.value)
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`ing-unit-${row.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Đơn vị *
                    </label>
                    <select
                      id={`ing-unit-${row.key}`}
                      value={row.unit}
                      onChange={(e) =>
                        updateIngredient(row.key, "unit", e.target.value)
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    >
                      {UNIT_OPTIONS.map((unitOption) => (
                        <option key={unitOption} value={unitOption}>
                          {UNIT_LABELS[unitOption]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`ing-group-${row.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Nhóm (tùy chọn)
                    </label>
                    <input
                      id={`ing-group-${row.key}`}
                      type="text"
                      maxLength={100}
                      value={row.groupName}
                      onChange={(e) =>
                        updateIngredient(row.key, "groupName", e.target.value)
                      }
                      placeholder="Phần vỏ, Phần nhân..."
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`ing-note-${row.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Ghi chú (tùy chọn)
                    </label>
                    <input
                      id={`ing-note-${row.key}`}
                      type="text"
                      maxLength={255}
                      value={row.note}
                      onChange={(e) =>
                        updateIngredient(row.key, "note", e.target.value)
                      }
                      placeholder="để nhiệt độ phòng..."
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#2a1e17]">
            Các bước thực hiện
          </h2>
          <button
            type="button"
            onClick={() => setSteps((prev) => [...prev, createEmptyStep()])}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#8b3e13] bg-[#fdf8f2] px-4 py-2 text-base font-semibold text-[#8b3e13] hover:bg-[#f5ebe0]"
          >
            Thêm bước
          </button>
        </div>

        {steps.length === 0 ? (
          <p className="text-base text-[#5c4638]">
            Chưa có bước thực hiện nào. Nhấn &quot;Thêm bước&quot; để bắt đầu.
          </p>
        ) : (
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div
                key={step.key}
                className="space-y-3 rounded-xl border border-[#e4d4c2] bg-[#fdf8f2] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#6f300d]">
                    Bước {index + 1}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveStep(index, -1)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3 py-1.5 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0] disabled:opacity-45"
                    >
                      Lên
                    </button>
                    <button
                      type="button"
                      disabled={index === steps.length - 1}
                      onClick={() => moveStep(index, 1)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-3 py-1.5 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0] disabled:opacity-45"
                    >
                      Xuống
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStep(step.key)}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#c97a6d] bg-[#fff5f2] px-3 py-1.5 text-sm font-semibold text-[#7a1e12] hover:bg-[#fde4dc]"
                    >
                      Xóa bước
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`step-content-${step.key}`}
                    className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                  >
                    Nội dung bước {index + 1} *
                  </label>
                  <textarea
                    id={`step-content-${step.key}`}
                    rows={3}
                    maxLength={5000}
                    value={step.content}
                    onChange={(e) =>
                      updateStep(step.key, "content", e.target.value)
                    }
                    className="w-full rounded-xl border border-[#cfb89e] bg-white px-3.5 py-2.5 text-base text-[#2a1e17]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`step-video-sec-${step.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Giây bắt đầu trên video (tùy chọn)
                    </label>
                    <input
                      id={`step-video-sec-${step.key}`}
                      type="number"
                      min={0}
                      step={1}
                      value={step.videoStartSecond}
                      onChange={(e) =>
                        updateStep(step.key, "videoStartSecond", e.target.value)
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`step-timer-sec-${step.key}`}
                      className="mb-1 block text-sm font-semibold text-[#2a1e17]"
                    >
                      Thời gian hẹn giờ gợi ý (giây, tùy chọn)
                    </label>
                    <input
                      id={`step-timer-sec-${step.key}`}
                      type="number"
                      min={0}
                      step={1}
                      value={step.timerSeconds}
                      onChange={(e) =>
                        updateStep(step.key, "timerSeconds", e.target.value)
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-white px-3 py-2 text-base text-[#2a1e17]"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor={`step-image-upload-${step.key}`}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-[#cfb89e] bg-white px-4 py-2 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
                    >
                      {uploadingTarget === step.key
                        ? "Đang tải ảnh bước..."
                        : "Tải ảnh minh họa bước (tùy chọn)"}
                    </label>
                    <input
                      id={`step-image-upload-${step.key}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingTarget !== null}
                      onChange={(e) => handleStepFileChange(step.key, e)}
                      className="sr-only"
                    />

                    {step.imageUrl ? (
                      <button
                        type="button"
                        onClick={() => updateStep(step.key, "imageUrl", "")}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-[#c97a6d] bg-[#fff5f2] px-4 py-2 text-sm font-semibold text-[#7a1e12] hover:bg-[#fde4dc]"
                      >
                        Xóa ảnh bước
                      </button>
                    ) : null}
                  </div>

                  {step.imageUrl ? (
                    <div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={step.imageUrl}
                        alt={`Xem trước ảnh minh họa bước ${index + 1}`}
                        loading="lazy"
                        className="aspect-[16/10] w-full max-w-sm rounded-xl border border-[#e4d4c2] object-cover"
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section
        aria-labelledby="publish-check-heading"
        className="space-y-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:p-6"
      >
        <div>
          <h2
            id="publish-check-heading"
            className="text-xl font-bold text-[#2a1e17]"
          >
            Kiểm tra trước khi đăng
          </h2>
          <p className="mt-1 text-base text-[#5c4638]">
            {missingRequired.length === 0 && missingRecommended.length === 0
              ? "Công thức đã đầy đủ các mục nên có."
              : `Còn ${missingRequired.length} mục bắt buộc và ${missingRecommended.length} mục nên bổ sung.`}
            {isDirty ? " Bạn có thay đổi chưa lưu." : ""}
          </p>
        </div>

        <ul className="space-y-1.5 text-base">
          {[
            ...requiredChecks.map((item) => ({ ...item, kind: "required" })),
            ...recommendedChecks.map((item) => ({ ...item, kind: "recommended" })),
            ...optionalChecks.map((item) => ({ ...item, kind: "optional" })),
          ].map((item) => (
            <li
              key={item.label}
              className={
                item.ok
                  ? "text-[#1e4d1c]"
                  : item.kind === "required"
                    ? "font-semibold text-[#7a1e12]"
                    : item.kind === "recommended"
                      ? "text-[#7a4a0a]"
                      : "text-[#5c4638]"
              }
            >
              <span className="mr-2 inline-block min-w-[4.5rem] font-semibold">
                {item.ok
                  ? "[Đạt]"
                  : item.kind === "required"
                    ? "[Thiếu]"
                    : item.kind === "recommended"
                      ? "[Nên có]"
                      : "[Tùy chọn]"}
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="w-full sm:max-w-xs">
          <label
            htmlFor="recipe-status"
            className="mb-1.5 block text-base font-semibold text-[#2a1e17]"
          >
            Trạng thái xuất bản
          </label>
          <select
            id="recipe-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as RecipeStatus)}
            className="min-h-[44px] w-full rounded-xl border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base text-[#2a1e17]"
          >
            <option value="DRAFT">{STATUS_LABELS.DRAFT}</option>
            <option value="PUBLISHED">{STATUS_LABELS.PUBLISHED}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#cfb89e] bg-white px-6 py-2.5 text-base font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={isPending || uploadingTarget !== null}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#8b3e13] px-8 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </section>
    </form>
  );
}
