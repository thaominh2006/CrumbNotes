package com.example.crumbnotes.dto.response;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.IngredientUnit;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO trả về toàn bộ thông tin lưu trữ của công thức cho màn hình quản trị.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminRecipeDetailResponse {

    private Long id;

    private String title;

    private String slug;

    private String description;

    private RecipeOrigin origin;

    private Difficulty difficulty;

    private int prepMinutes;

    private int bakeMinutes;

    private int totalMinutes;

    private int baseServings;

    private boolean needsOven;

    private String thumbnailUrl;

    private String videoUrl;

    private RecipeStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private List<Long> categoryIds;

    private List<String> tagNames;

    private List<IngredientLine> ingredients;

    private List<StepLine> steps;

    /**
     * Dòng nguyên liệu gốc kèm thứ tự sắp xếp lưu trong cơ sở dữ liệu.
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class IngredientLine {

        private Long id;

        private String ingredientName;

        private BigDecimal amount;

        private IngredientUnit unit;

        private String note;

        private String groupName;

        private int sortOrder;
    }

    /**
     * Bước thực hiện gốc kèm thứ tự bước lưu trong cơ sở dữ liệu.
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StepLine {

        private Long id;

        private int stepOrder;

        private String content;

        private String imageUrl;

        private Integer videoStartSecond;

        private Integer timerSeconds;
    }
}
