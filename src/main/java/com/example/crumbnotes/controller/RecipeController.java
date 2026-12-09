package com.example.crumbnotes.controller;

import com.example.crumbnotes.dto.request.RecipeSearchRequest;
import com.example.crumbnotes.dto.response.PageResponse;
import com.example.crumbnotes.dto.response.RecipeDetailResponse;
import com.example.crumbnotes.dto.response.RecipeSummaryResponse;
import com.example.crumbnotes.service.RecipeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controller cung cấp các endpoint công khai cho công thức làm bánh.
 */
@RestController
@RequestMapping("/api/recipes")
@RequiredArgsConstructor
public class RecipeController {

    private final RecipeService recipeService;

    /**
     * Tìm kiếm và phân trang danh sách công thức đã xuất bản.
     *
     * @param request tham số truy vấn lọc và phân trang
     * @return phản hồi chứa danh sách công thức phân trang
     */
    @GetMapping
    public ResponseEntity<PageResponse<RecipeSummaryResponse>> search(
        @Valid RecipeSearchRequest request
    ) {
        return ResponseEntity.ok(recipeService.search(request));
    }

    /**
     * Lấy chi tiết một công thức đã xuất bản theo slug.
     *
     * @param slug chuỗi định danh URL của công thức
     * @return phản hồi chứa thông tin chi tiết công thức
     */
    @GetMapping("/{slug}")
    public ResponseEntity<RecipeDetailResponse> getBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(recipeService.getBySlug(slug));
    }
}
