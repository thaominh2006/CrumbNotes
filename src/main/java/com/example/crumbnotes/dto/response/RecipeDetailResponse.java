package com.example.crumbnotes.dto.response;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.IngredientUnit;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO trả về thông tin chi tiết của một công thức làm bánh.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecipeDetailResponse {

    private Long id;

    private String title;

    private String slug;

    private String description;

    private String thumbnailUrl;

    private String videoUrl;

    private RecipeOrigin origin;

    private Difficulty difficulty;

    private int prepMinutes;

    private int bakeMinutes;

    /**
     * Tổng thời gian chuẩn bị và nướng, tính bằng phút.
     */
    private int totalMinutes;

    private int baseServings;

    private boolean needsOven;

    private List<CategoryResponse> categories;

    private List<String> tagNames;

    private List<IngredientLine> ingredients;

    private List<StepLine> steps;

    /**
     * Thông tin một dòng nguyên liệu và định lượng trong công thức.
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class IngredientLine {

        private String ingredientName;

        private BigDecimal amount;

        private IngredientUnit unit;

        private String note;

        private String groupName;
    }

    /**
     * Thông tin một bước thực hiện trong công thức.
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StepLine {

        private int stepOrder;

        private String content;

        private String imageUrl;

        private Integer videoStartSecond;

        private Integer timerSeconds;
    }
}
