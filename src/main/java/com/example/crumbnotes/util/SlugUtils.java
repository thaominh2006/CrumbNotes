package com.example.crumbnotes.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Lớp tiện ích hỗ trợ chuẩn hóa chuỗi thành slug thân thiện URL.
 */
public final class SlugUtils {

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9]+");
    private static final Pattern EDGE_HYPHENS = Pattern.compile("^-+|-+$");

    private SlugUtils() {
    }

    /**
     * Chuyển đổi chuỗi tiếng Việt có dấu thành chuỗi slug chữ thường không dấu.
     *
     * @param input chuỗi đầu vào cần chuyển đổi
     * @return chuỗi slug chuẩn hóa, hoặc "muc" nếu kết quả rỗng
     */
    public static String toSlug(String input) {
        if (input == null || input.isBlank()) {
            return "muc";
        }

        String replaced = input.trim()
            .replace("đ", "d")
            .replace("Đ", "d");
        String normalized = Normalizer.normalize(replaced, Normalizer.Form.NFD);
        String withoutDiacritics = COMBINING_MARKS.matcher(normalized).replaceAll("");
        String lower = withoutDiacritics.toLowerCase(Locale.ROOT);
        String hyphenated = NON_ALPHANUMERIC.matcher(lower).replaceAll("-");
        String trimmed = EDGE_HYPHENS.matcher(hyphenated).replaceAll("");

        return trimmed.isEmpty() ? "muc" : trimmed;
    }
}
