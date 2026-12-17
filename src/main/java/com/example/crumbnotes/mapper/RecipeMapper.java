package com.example.crumbnotes.mapper;

import com.example.crumbnotes.dto.response.CategoryResponse;
import com.example.crumbnotes.dto.response.RecipeDetailResponse;
import com.example.crumbnotes.dto.response.RecipeSummaryResponse;
import com.example.crumbnotes.entity.Category;
import com.example.crumbnotes.entity.Recipe;
import com.example.crumbnotes.entity.RecipeIngredient;
import com.example.crumbnotes.entity.RecipeStep;
import com.example.crumbnotes.entity.Tag;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * Thành phần chuyển đổi giữa các thực thể công thức, danh mục và DTO phản hồi.
 */
@Component
public class RecipeMapper {

    /**
     * Chuyển đổi thực thể {@link Recipe} sang DTO tóm tắt cho danh sách.
     *
     * @param recipe thực thể công thức
     * @return DTO tóm tắt công thức
     */
    public RecipeSummaryResponse toSummary(Recipe recipe) {
        List<String> categoryNames = recipe.getCategories().stream()
            .map(Category::getName)
            .sorted()
            .toList();

        return RecipeSummaryResponse.builder()
            .id(recipe.getId())
            .title(recipe.getTitle())
            .slug(recipe.getSlug())
            .description(recipe.getDescription())
            .thumbnailUrl(recipe.getThumbnailUrl())
            .videoUrl(recipe.getVideoUrl())
            .origin(recipe.getOrigin())
            .difficulty(recipe.getDifficulty())
            .prepMinutes(recipe.getPrepMinutes())
            .bakeMinutes(recipe.getBakeMinutes())
            .totalMinutes(recipe.getPrepMinutes() + recipe.getBakeMinutes())
            .needsOven(recipe.isNeedsOven())
            .categoryNames(categoryNames)
            .build();
    }

    /**
     * Chuyển đổi thực thể {@link Recipe} sang DTO chi tiết công thức.
     *
     * @param recipe thực thể công thức
     * @return DTO chi tiết công thức
     */
    public RecipeDetailResponse toDetail(Recipe recipe) {
        List<CategoryResponse> categories = recipe.getCategories().stream()
            .sorted(Comparator.comparing(Category::getName))
            .map(this::toCategoryResponse)
            .toList();

        List<String> tagNames = recipe.getTags().stream()
            .map(Tag::getName)
            .sorted()
            .toList();

        List<RecipeDetailResponse.IngredientLine> ingredients = recipe.getIngredients().stream()
            .map(this::toIngredientLine)
            .toList();

        List<RecipeDetailResponse.StepLine> steps = recipe.getSteps().stream()
            .map(this::toStepLine)
            .toList();

        return RecipeDetailResponse.builder()
            .id(recipe.getId())
            .title(recipe.getTitle())
            .slug(recipe.getSlug())
            .description(recipe.getDescription())
            .thumbnailUrl(recipe.getThumbnailUrl())
            .videoUrl(recipe.getVideoUrl())
            .origin(recipe.getOrigin())
            .difficulty(recipe.getDifficulty())
            .prepMinutes(recipe.getPrepMinutes())
            .bakeMinutes(recipe.getBakeMinutes())
            .totalMinutes(recipe.getPrepMinutes() + recipe.getBakeMinutes())
            .baseServings(recipe.getBaseServings())
            .needsOven(recipe.isNeedsOven())
            .categories(categories)
            .tagNames(tagNames)
            .ingredients(ingredients)
            .steps(steps)
            .build();
    }

    /**
     * Chuyển đổi thực thể {@link Category} sang {@link CategoryResponse}.
     *
     * @param category thực thể danh mục
     * @return DTO thông tin danh mục
     */
    public CategoryResponse toCategoryResponse(Category category) {
        return CategoryResponse.builder()
            .id(category.getId())
            .name(category.getName())
            .slug(category.getSlug())
            .description(category.getDescription())
            .build();
    }

    private RecipeDetailResponse.IngredientLine toIngredientLine(RecipeIngredient recipeIngredient) {
        return RecipeDetailResponse.IngredientLine.builder()
            .ingredientName(recipeIngredient.getIngredient().getName())
            .amount(recipeIngredient.getAmount())
            .unit(recipeIngredient.getUnit())
            .note(recipeIngredient.getNote())
            .groupName(recipeIngredient.getGroupName())
            .build();
    }

    private RecipeDetailResponse.StepLine toStepLine(RecipeStep recipeStep) {
        return RecipeDetailResponse.StepLine.builder()
            .stepOrder(recipeStep.getStepOrder())
            .content(recipeStep.getContent())
            .imageUrl(recipeStep.getImageUrl())
            .videoStartSecond(recipeStep.getVideoStartSecond())
            .timerSeconds(recipeStep.getTimerSeconds())
            .build();
    }
}
