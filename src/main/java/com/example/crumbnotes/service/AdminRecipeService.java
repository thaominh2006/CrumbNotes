package com.example.crumbnotes.service;

import com.example.crumbnotes.dto.request.RecipeCreateRequest;
import com.example.crumbnotes.dto.request.RecipeStatusRequest;
import com.example.crumbnotes.dto.response.AdminRecipeDetailResponse;
import com.example.crumbnotes.dto.response.AdminRecipeSummaryResponse;
import com.example.crumbnotes.dto.response.PageResponse;
import com.example.crumbnotes.entity.Category;
import com.example.crumbnotes.entity.Ingredient;
import com.example.crumbnotes.entity.Recipe;
import com.example.crumbnotes.entity.RecipeIngredient;
import com.example.crumbnotes.entity.RecipeStep;
import com.example.crumbnotes.entity.Tag;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import com.example.crumbnotes.exception.BadRequestException;
import com.example.crumbnotes.exception.ConflictException;
import com.example.crumbnotes.exception.ResourceNotFoundException;
import com.example.crumbnotes.mapper.AdminRecipeMapper;
import com.example.crumbnotes.repository.CategoryRepository;
import com.example.crumbnotes.repository.IngredientRepository;
import com.example.crumbnotes.repository.RecipeRepository;
import com.example.crumbnotes.repository.TagRepository;
import com.example.crumbnotes.util.SlugUtils;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Service xử lý nghiệp vụ quản trị công thức làm bánh (tạo, sửa, xóa, xuất bản).
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminRecipeService {

    private final RecipeRepository recipeRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;
    private final IngredientRepository ingredientRepository;
    private final AdminRecipeMapper adminRecipeMapper;

    /**
     * Tìm kiếm và phân trang tất cả công thức (cả bản nháp và đã xuất bản) cho quản trị viên.
     *
     * @param keyword từ khóa tìm theo tiêu đề
     * @param status trạng thái công thức (tùy chọn)
     * @param page chỉ số trang bắt đầu từ 0
     * @param size số lượng phần tử mỗi trang
     * @return dữ liệu phân trang tóm tắt công thức quản trị
     */
    public PageResponse<AdminRecipeSummaryResponse> search(
        String keyword,
        RecipeStatus status,
        int page,
        int size
    ) {
        Specification<Recipe> spec = buildSearchSpecification(keyword, status);
        Sort sort = Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.desc("id"));
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminRecipeSummaryResponse> resultPage = recipeRepository.findAll(spec, pageable)
            .map(adminRecipeMapper::toSummary);
        return PageResponse.from(resultPage);
    }

    /**
     * Lấy chi tiết đầy đủ một công thức theo id bất kể trạng thái.
     *
     * @param id mã định danh công thức
     * @return DTO chi tiết công thức quản trị
     */
    public AdminRecipeDetailResponse getById(Long id) {
        Recipe recipe = recipeRepository.findWithAssociationsById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy công thức với id: " + id
            ));
        return adminRecipeMapper.toDetail(recipe);
    }

    /**
     * Tạo mới một công thức làm bánh cùng danh mục, thẻ, nguyên liệu và các bước thực hiện.
     *
     * @param request dữ liệu công thức gửi lên
     * @return DTO chi tiết công thức vừa tạo
     */
    @Transactional
    public AdminRecipeDetailResponse create(RecipeCreateRequest request) {
        RecipeStatus targetStatus = request.getStatus() != null ? request.getStatus() : RecipeStatus.DRAFT;
        validatePublishedRequirements(targetStatus, request.getIngredients(), request.getSteps());

        Set<Category> categories = resolveCategories(request.getCategoryIds());
        Set<Tag> tags = resolveTags(request.getTagNames());
        String slug = resolveSlugForCreate(request.getSlug(), request.getTitle());

        Recipe recipe = new Recipe();
        applyScalarFields(recipe, request, slug, targetStatus);
        recipe.setCategories(categories);
        recipe.setTags(tags);
        appendIngredientsAndSteps(recipe, request.getIngredients(), request.getSteps());

        Recipe saved = recipeRepository.saveAndFlush(recipe);
        return adminRecipeMapper.toDetail(saved);
    }

    /**
     * Cập nhật toàn bộ thông tin một công thức hiện có theo id.
     *
     * @param id mã định danh công thức cần cập nhật
     * @param request dữ liệu công thức mới
     * @return DTO chi tiết công thức sau khi cập nhật
     */
    @Transactional
    public AdminRecipeDetailResponse update(Long id, RecipeCreateRequest request) {
        Recipe recipe = recipeRepository.findWithAssociationsById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy công thức với id: " + id
            ));

        RecipeStatus targetStatus = request.getStatus() != null ? request.getStatus() : RecipeStatus.DRAFT;
        validatePublishedRequirements(targetStatus, request.getIngredients(), request.getSteps());

        Set<Category> categories = resolveCategories(request.getCategoryIds());
        Set<Tag> tags = resolveTags(request.getTagNames());
        String slug = resolveSlugForUpdate(recipe.getId(), recipe.getSlug(), request.getSlug());

        applyScalarFields(recipe, request, slug, targetStatus);
        recipe.getCategories().clear();
        recipe.getCategories().addAll(categories);
        recipe.getTags().clear();
        recipe.getTags().addAll(tags);

        // Xóa và flush trước để tránh xung đột khóa duy nhất (recipe_id, step_order) khi Hibernate chèn trước xóa sau.
        recipe.getIngredients().clear();
        recipe.getSteps().clear();
        recipeRepository.flush();

        appendIngredientsAndSteps(recipe, request.getIngredients(), request.getSteps());

        Recipe saved = recipeRepository.saveAndFlush(recipe);
        return adminRecipeMapper.toDetail(saved);
    }

    /**
     * Xóa vĩnh viễn một công thức theo id.
     *
     * @param id mã định danh công thức cần xóa
     */
    @Transactional
    public void delete(Long id) {
        Recipe recipe = recipeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy công thức với id: " + id
            ));
        recipeRepository.delete(recipe);
    }

    /**
     * Cập nhật trạng thái xuất bản (DRAFT hoặc PUBLISHED) cho công thức.
     *
     * @param id mã định danh công thức
     * @param request yêu cầu trạng thái mới
     * @return DTO chi tiết công thức sau khi đổi trạng thái
     */
    @Transactional
    public AdminRecipeDetailResponse updateStatus(Long id, RecipeStatusRequest request) {
        Recipe recipe = recipeRepository.findWithAssociationsById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy công thức với id: " + id
            ));

        if (request.getStatus() == RecipeStatus.PUBLISHED
            && (recipe.getIngredients().isEmpty() || recipe.getSteps().isEmpty())) {
            throw new BadRequestException(
                "Công thức xuất bản phải có ít nhất 1 nguyên liệu và 1 bước thực hiện"
            );
        }

        recipe.setStatus(request.getStatus());
        Recipe saved = recipeRepository.saveAndFlush(recipe);
        return adminRecipeMapper.toDetail(saved);
    }

    private Specification<Recipe> buildSearchSpecification(String keyword, RecipeStatus status) {
        Specification<Recipe> spec = Specification.unrestricted();

        if (StringUtils.hasText(keyword)) {
            String escaped = escapeLikeWildcards(keyword.trim());
            String pattern = "%" + escaped.toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) ->
                cb.like(cb.lower(root.get("title")), pattern, '\\')
            );
        }

        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }

        return spec;
    }

    private void validatePublishedRequirements(
        RecipeStatus status,
        List<RecipeCreateRequest.IngredientItem> ingredients,
        List<RecipeCreateRequest.StepItem> steps
    ) {
        if (status == RecipeStatus.PUBLISHED) {
            boolean hasIngredients = ingredients != null && !ingredients.isEmpty();
            boolean hasSteps = steps != null && !steps.isEmpty();
            if (!hasIngredients || !hasSteps) {
                throw new BadRequestException(
                    "Công thức xuất bản phải có ít nhất 1 nguyên liệu và 1 bước thực hiện"
                );
            }
        }
    }

    private Set<Category> resolveCategories(List<Long> categoryIds) {
        if (categoryIds == null || categoryIds.isEmpty()) {
            return new HashSet<>();
        }

        Set<Long> requestedIds = new LinkedHashSet<>(categoryIds);
        List<Category> found = categoryRepository.findAllById(requestedIds);
        Set<Long> foundIds = found.stream()
            .map(Category::getId)
            .collect(Collectors.toSet());

        List<Long> missingIds = requestedIds.stream()
            .filter(id -> !foundIds.contains(id))
            .toList();

        if (!missingIds.isEmpty()) {
            String missingText = missingIds.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));
            throw new BadRequestException("Không tìm thấy danh mục với id: " + missingText);
        }

        return new HashSet<>(found);
    }

    private Set<Tag> resolveTags(List<String> tagNames) {
        if (tagNames == null || tagNames.isEmpty()) {
            return new HashSet<>();
        }

        Set<Tag> resolved = new HashSet<>();
        Set<String> seenLower = new HashSet<>();

        for (String rawName : tagNames) {
            String trimmedName = rawName.trim();
            String key = trimmedName.toLowerCase(Locale.ROOT);
            if (!seenLower.add(key)) {
                continue;
            }

            Tag tag = tagRepository.findByNameIgnoreCase(trimmedName)
                .orElseGet(() -> createNewTag(trimmedName));
            resolved.add(tag);
        }

        return resolved;
    }

    private Tag createNewTag(String tagName) {
        String baseSlug = SlugUtils.toSlug(tagName);
        String candidate = baseSlug;
        int suffix = 2;
        while (tagRepository.existsBySlug(candidate)) {
            candidate = baseSlug + "-" + suffix;
            suffix++;
        }

        Tag tag = new Tag();
        tag.setName(tagName);
        tag.setSlug(candidate);
        return tagRepository.save(tag);
    }

    private String resolveSlugForCreate(String requestedSlug, String title) {
        if (StringUtils.hasText(requestedSlug)) {
            String normalized = requestedSlug.trim();
            if (recipeRepository.existsBySlug(normalized)) {
                throw new ConflictException("Slug công thức đã tồn tại: " + normalized);
            }
            return normalized;
        }

        String baseSlug = SlugUtils.toSlug(title);
        String candidate = baseSlug;
        int suffix = 2;
        while (recipeRepository.existsBySlug(candidate)) {
            candidate = baseSlug + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String resolveSlugForUpdate(Long recipeId, String currentSlug, String requestedSlug) {
        if (!StringUtils.hasText(requestedSlug)) {
            return currentSlug;
        }

        String normalized = requestedSlug.trim();
        if (normalized.equals(currentSlug)) {
            return currentSlug;
        }

        if (recipeRepository.existsBySlugAndIdNot(normalized, recipeId)) {
            throw new ConflictException("Slug công thức đã tồn tại: " + normalized);
        }
        return normalized;
    }

    private void applyScalarFields(
        Recipe recipe,
        RecipeCreateRequest request,
        String slug,
        RecipeStatus status
    ) {
        recipe.setTitle(request.getTitle().trim());
        recipe.setSlug(slug);
        recipe.setDescription(trimToNull(request.getDescription()));
        recipe.setOrigin(request.getOrigin());
        recipe.setDifficulty(request.getDifficulty());
        recipe.setPrepMinutes(request.getPrepMinutes());
        recipe.setBakeMinutes(request.getBakeMinutes());
        recipe.setBaseServings(request.getBaseServings());
        recipe.setNeedsOven(request.getNeedsOven());
        recipe.setThumbnailUrl(trimToNull(request.getThumbnailUrl()));
        recipe.setVideoUrl(trimToNull(request.getVideoUrl()));
        recipe.setStatus(status);
    }

    private void appendIngredientsAndSteps(
        Recipe recipe,
        List<RecipeCreateRequest.IngredientItem> ingredientItems,
        List<RecipeCreateRequest.StepItem> stepItems
    ) {
        Map<String, Ingredient> ingredientCache = new HashMap<>();

        if (ingredientItems != null) {
            for (int i = 0; i < ingredientItems.size(); i++) {
                RecipeCreateRequest.IngredientItem item = ingredientItems.get(i);
                String trimmedName = item.getIngredientName().trim();
                String cacheKey = trimmedName.toLowerCase(Locale.ROOT);

                Ingredient ingredient = ingredientCache.computeIfAbsent(
                    cacheKey,
                    k -> ingredientRepository.findByNameIgnoreCase(trimmedName)
                        .orElseGet(() -> createNewIngredient(trimmedName))
                );

                RecipeIngredient recipeIngredient = new RecipeIngredient();
                recipeIngredient.setIngredient(ingredient);
                recipeIngredient.setAmount(item.getAmount());
                recipeIngredient.setUnit(item.getUnit());
                recipeIngredient.setNote(trimToNull(item.getNote()));
                recipeIngredient.setGroupName(trimToNull(item.getGroupName()));
                recipeIngredient.setSortOrder(i + 1);
                recipe.addIngredient(recipeIngredient);
            }
        }

        if (stepItems != null) {
            for (int i = 0; i < stepItems.size(); i++) {
                RecipeCreateRequest.StepItem item = stepItems.get(i);
                RecipeStep step = new RecipeStep();
                step.setStepOrder(i + 1);
                step.setContent(item.getContent().trim());
                step.setImageUrl(trimToNull(item.getImageUrl()));
                step.setVideoStartSecond(item.getVideoStartSecond());
                step.setTimerSeconds(item.getTimerSeconds());
                recipe.addStep(step);
            }
        }
    }

    private Ingredient createNewIngredient(String name) {
        Ingredient ingredient = new Ingredient();
        ingredient.setName(name);
        return ingredientRepository.save(ingredient);
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private String escapeLikeWildcards(String input) {
        return input
            .replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_");
    }
}
