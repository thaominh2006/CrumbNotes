package com.example.crumbnotes.service;

import com.example.crumbnotes.dto.response.CategoryResponse;
import com.example.crumbnotes.mapper.RecipeMapper;
import com.example.crumbnotes.repository.CategoryRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service xử lý nghiệp vụ liên quan đến danh mục công thức.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final RecipeMapper recipeMapper;

    /**
     * Lấy danh sách toàn bộ danh mục công thức, sắp xếp theo tên tăng dần.
     *
     * @return danh sách DTO thông tin danh mục
     */
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAllByOrderByNameAsc().stream()
            .map(recipeMapper::toCategoryResponse)
            .toList();
    }
}
