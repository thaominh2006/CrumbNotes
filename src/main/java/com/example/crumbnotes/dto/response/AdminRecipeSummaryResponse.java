package com.example.crumbnotes.dto.response;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO trả về thông tin tóm tắt công thức trong danh sách quản trị.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminRecipeSummaryResponse {

    private Long id;

    private String title;

    private String slug;

    private RecipeStatus status;

    private RecipeOrigin origin;

    private Difficulty difficulty;

    private int totalMinutes;

    private String thumbnailUrl;

    private LocalDateTime updatedAt;
}
