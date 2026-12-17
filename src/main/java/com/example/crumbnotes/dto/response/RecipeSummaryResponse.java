package com.example.crumbnotes.dto.response;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO trả về thông tin tóm tắt của công thức làm bánh trong danh sách.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecipeSummaryResponse {

    private Long id;

    private String title;

    private String slug;

    private String description;

    private String thumbnailUrl;

    /**
     * Đường dẫn video hướng dẫn, null nếu công thức chưa có video.
     */
    private String videoUrl;

    private RecipeOrigin origin;

    private Difficulty difficulty;

    private int prepMinutes;

    private int bakeMinutes;

    /**
     * Tổng thời gian chuẩn bị và nướng, tính bằng phút.
     */
    private int totalMinutes;

    private boolean needsOven;

    private List<String> categoryNames;
}
