package com.example.crumbnotes.mapper;

import com.example.crumbnotes.dto.response.AdminRecipeDetailResponse;
import com.example.crumbnotes.dto.response.AdminRecipeSummaryResponse;
import com.example.crumbnotes.entity.Category;
import com.example.crumbnotes.entity.Recipe;
import com.example.crumbnotes.entity.RecipeIngredient;
import com.example.crumbnotes.entity.RecipeStep;
import com.example.crumbnotes.entity.Tag;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * Thành phần chuyển đổi dữ liệu thực thể công thức sang DTO cho giao diện quản trị.
 */
@Component
public class AdminRecipeMapper {

    /**
     * Chuyển đổi thực thể {@link Recipe} sang DTO tóm tắt trong danh sách quản trị.
     *
     * @param recipe thực thể công thức
     * @return DTO tóm tắt quản trị
     */
    public AdminRecipeSummaryResponse toSummary(Recipe recipe) {
        return AdminRecipeSummaryResponse.builder()
            .id(recipe.getId())
            .title(recipe.getTitle())
            .slug(recipe.getSlug())
            .status(recipe.getStatus())
            .origin(recipe.getOrigin())
            .difficulty(recipe.getDifficulty())
            .totalMinutes(recipe.getPrepMinutes() + recipe.getBakeMinutes())
            .thumbnailUrl(recipe.getThumbnailUrl())
            .updatedAt(recipe.getUpdatedAt())
            .build();
    }

    /**
     * Chuyển đổi thực thể {@link Recipe} sang DTO chi tiết quản trị với đầy đủ trường gốc.
     *
     * @param recipe thực thể công thức
     * @return DTO chi tiết quản trị
     */
    public AdminRecipeDetailResponse toDetail(Recipe recipe) {
        List<Long> categoryIds = recipe.getCategories().stream()
            .map(Category::getId)
            .sorted()
            .toList();

        List<String> tagNames = recipe.getTags().stream()
            .map(Tag::getName)
            .sorted()
            .toList();

        List<AdminRecipeDetailResponse.IngredientLine> ingredients = recipe.getIngredients().stream()
            .map(this::toIngredientLine)
            .toList();

        List<AdminRecipeDetailResponse.StepLine> steps = recipe.getSteps().stream()
            .map(this::toStepLine)
            .toList();

        return AdminRecipeDetailResponse.builder()
            .id(recipe.getId())
            .title(recipe.getTitle())
            .slug(recipe.getSlug())
            .description(recipe.getDescription())
            .origin(recipe.getOrigin())
            .difficulty(recipe.getDifficulty())
            .prepMinutes(recipe.getPrepMinutes())
            .bakeMinutes(recipe.getBakeMinutes())
            .totalMinutes(recipe.getPrepMinutes() + recipe.getBakeMinutes())
            .baseServings(recipe.getBaseServings())
            .needsOven(recipe.isNeedsOven())
            .thumbnailUrl(recipe.getThumbnailUrl())
            .videoUrl(recipe.getVideoUrl())
            .status(recipe.getStatus())
            .createdAt(recipe.getCreatedAt())
            .updatedAt(recipe.getUpdatedAt())
            .categoryIds(categoryIds)
            .tagNames(tagNames)
            .ingredients(ingredients)
            .steps(steps)
            .build();
    }

    private AdminRecipeDetailResponse.IngredientLine toIngredientLine(RecipeIngredient recipeIngredient) {
        return AdminRecipeDetailResponse.IngredientLine.builder()
            .id(recipeIngredient.getId())
            .ingredientName(recipeIngredient.getIngredient().getName())
            .amount(recipeIngredient.getAmount())
            .unit(recipeIngredient.getUnit())
            .note(recipeIngredient.getNote())
            .groupName(recipeIngredient.getGroupName())
            .sortOrder(recipeIngredient.getSortOrder())
            .build();
    }

    private AdminRecipeDetailResponse.StepLine toStepLine(RecipeStep recipeStep) {
        return AdminRecipeDetailResponse.StepLine.builder()
            .id(recipeStep.getId())
            .stepOrder(recipeStep.getStepOrder())
            .content(recipeStep.getContent())
            .imageUrl(recipeStep.getImageUrl())
            .videoStartSecond(recipeStep.getVideoStartSecond())
            .timerSeconds(recipeStep.getTimerSeconds())
            .build();
    }
}
