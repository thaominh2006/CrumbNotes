package com.example.crumbnotes.service;

import com.example.crumbnotes.dto.request.RecipeSearchRequest;
import com.example.crumbnotes.dto.response.PageResponse;
import com.example.crumbnotes.dto.response.RecipeDetailResponse;
import com.example.crumbnotes.dto.response.RecipeSummaryResponse;
import com.example.crumbnotes.entity.Category;
import com.example.crumbnotes.entity.Recipe;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import com.example.crumbnotes.exception.ResourceNotFoundException;
import com.example.crumbnotes.mapper.RecipeMapper;
import com.example.crumbnotes.repository.RecipeRepository;
import jakarta.persistence.criteria.Join;
import java.util.List;
import java.util.Locale;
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
 * Service xử lý nghiệp vụ liên quan đến công thức làm bánh.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RecipeService {

    private final RecipeRepository recipeRepository;
    private final RecipeMapper recipeMapper;

    /**
     * Tìm kiếm, lọc và phân trang danh sách công thức đã xuất bản.
     *
     * @param request tiêu chí tìm kiếm và phân trang
     * @return dữ liệu phân trang gồm danh sách tóm tắt công thức
     */
    public PageResponse<RecipeSummaryResponse> search(RecipeSearchRequest request) {
        Specification<Recipe> spec = buildSearchSpecification(request);
        Sort sort = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));
        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

        Page<RecipeSummaryResponse> resultPage = recipeRepository.findAll(spec, pageable)
            .map(recipeMapper::toSummary);
        return PageResponse.from(resultPage);
    }

    /**
     * Lấy chi tiết một công thức đã xuất bản theo slug.
     *
     * @param slug chuỗi định danh URL của công thức
     * @return DTO chi tiết công thức
     */
    public RecipeDetailResponse getBySlug(String slug) {
        Recipe recipe = recipeRepository.findBySlugAndStatus(slug, RecipeStatus.PUBLISHED)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy công thức với slug: " + slug
            ));
        return recipeMapper.toDetail(recipe);
    }

    private Specification<Recipe> buildSearchSpecification(RecipeSearchRequest request) {
        Specification<Recipe> spec = Specification.where(
            (root, query, cb) -> cb.equal(root.get("status"), RecipeStatus.PUBLISHED)
        );

        if (StringUtils.hasText(request.getKeyword())) {
            String escaped = escapeLikeWildcards(request.getKeyword().trim());
            String pattern = "%" + escaped.toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("title")), pattern, '\\'),
                cb.like(cb.lower(root.get("description")), pattern, '\\')
            ));
        }

        if (StringUtils.hasText(request.getCategory())) {
            String categorySlug = request.getCategory().trim();
            spec = spec.and((root, query, cb) -> {
                if (query != null) {
                    query.distinct(true);
                }
                Join<Recipe, Category> categoryJoin = root.join("categories");
                return cb.equal(categoryJoin.get("slug"), categorySlug);
            });
        }

        if (request.getOrigin() != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("origin"), request.getOrigin()));
        }

        if (request.getDifficulty() != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("difficulty"), request.getDifficulty()));
        }

        if (request.getMaxMinutes() != null) {
            spec = spec.and((root, query, cb) -> cb.lessThanOrEqualTo(
                cb.sum(root.get("prepMinutes"), root.get("bakeMinutes")),
                request.getMaxMinutes()
            ));
        }

        if (request.getNeedsOven() != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("needsOven"), request.getNeedsOven()));
        }

        if (Boolean.TRUE.equals(request.getHasVideo())) {
            spec = spec.and((root, query, cb) -> cb.and(
                cb.isNotNull(root.get("videoUrl")),
                cb.notEqual(cb.trim(root.get("videoUrl")), "")
            ));
        }

        if (request.getSlugs() != null && !request.getSlugs().isEmpty()) {
            List<String> slugs = request.getSlugs().stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .toList();
            if (slugs.isEmpty()) {
                spec = spec.and((root, query, cb) -> cb.disjunction());
            } else {
                spec = spec.and((root, query, cb) -> root.get("slug").in(slugs));
            }
        }

        return spec;
    }

    private String escapeLikeWildcards(String input) {
        return input
            .replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_");
    }
}
