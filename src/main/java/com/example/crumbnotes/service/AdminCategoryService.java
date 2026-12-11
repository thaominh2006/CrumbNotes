package com.example.crumbnotes.service;

import com.example.crumbnotes.dto.request.CategoryRequest;
import com.example.crumbnotes.dto.response.CategoryResponse;
import com.example.crumbnotes.entity.Category;
import com.example.crumbnotes.exception.ConflictException;
import com.example.crumbnotes.exception.ResourceNotFoundException;
import com.example.crumbnotes.mapper.RecipeMapper;
import com.example.crumbnotes.repository.CategoryRepository;
import com.example.crumbnotes.repository.RecipeRepository;
import com.example.crumbnotes.util.SlugUtils;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Service xử lý nghiệp vụ quản trị danh mục công thức.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;
    private final RecipeRepository recipeRepository;
    private final RecipeMapper recipeMapper;

    /**
     * Lấy toàn bộ danh mục sắp xếp theo tên tăng dần.
     *
     * @return danh sách DTO danh mục
     */
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
            .map(recipeMapper::toCategoryResponse)
            .toList();
    }

    /**
     * Tạo mới một danh mục công thức.
     *
     * @param request dữ liệu danh mục cần tạo
     * @return DTO danh mục vừa tạo
     */
    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String slug = resolveSlugForCreate(request.getSlug(), request.getName());

        Category category = new Category();
        category.setName(request.getName().trim());
        category.setSlug(slug);
        category.setDescription(trimToNull(request.getDescription()));

        Category saved = categoryRepository.save(category);
        return recipeMapper.toCategoryResponse(saved);
    }

    /**
     * Cập nhật thông tin một danh mục theo id.
     *
     * @param id mã định danh danh mục
     * @param request dữ liệu cập nhật
     * @return DTO danh mục sau cập nhật
     */
    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy danh mục với id: " + id
            ));

        String slug = resolveSlugForUpdate(category.getId(), category.getSlug(), request.getSlug());
        category.setName(request.getName().trim());
        category.setSlug(slug);
        category.setDescription(trimToNull(request.getDescription()));

        Category saved = categoryRepository.save(category);
        return recipeMapper.toCategoryResponse(saved);
    }

    /**
     * Xóa danh mục theo id nếu chưa có công thức nào gắn với danh mục này.
     *
     * @param id mã định danh danh mục cần xóa
     */
    @Transactional
    public void delete(Long id) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Không tìm thấy danh mục với id: " + id
            ));

        if (recipeRepository.existsByCategoriesId(id)) {
            throw new ConflictException(
                "Không thể xóa danh mục đang được sử dụng bởi công thức"
            );
        }

        categoryRepository.delete(category);
    }

    private String resolveSlugForCreate(String requestedSlug, String name) {
        if (StringUtils.hasText(requestedSlug)) {
            String normalized = requestedSlug.trim();
            if (categoryRepository.existsBySlug(normalized)) {
                throw new ConflictException("Slug danh mục đã tồn tại: " + normalized);
            }
            return normalized;
        }

        String baseSlug = SlugUtils.toSlug(name);
        String candidate = baseSlug;
        int suffix = 2;
        while (categoryRepository.existsBySlug(candidate)) {
            candidate = baseSlug + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String resolveSlugForUpdate(Long categoryId, String currentSlug, String requestedSlug) {
        if (!StringUtils.hasText(requestedSlug)) {
            return currentSlug;
        }

        String normalized = requestedSlug.trim();
        if (normalized.equals(currentSlug)) {
            return currentSlug;
        }

        if (categoryRepository.existsBySlugAndIdNot(normalized, categoryId)) {
            throw new ConflictException("Slug danh mục đã tồn tại: " + normalized);
        }
        return normalized;
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
