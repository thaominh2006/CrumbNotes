package com.example.crumbnotes.controller.admin;

import com.example.crumbnotes.dto.request.RecipeCreateRequest;
import com.example.crumbnotes.dto.request.RecipeStatusRequest;
import com.example.crumbnotes.dto.response.AdminRecipeDetailResponse;
import com.example.crumbnotes.dto.response.AdminRecipeSummaryResponse;
import com.example.crumbnotes.dto.response.PageResponse;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import com.example.crumbnotes.service.AdminRecipeService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Controller cung cấp các endpoint quản trị cho công thức làm bánh.
 */
@RestController
@RequestMapping("/api/admin/recipes")
@RequiredArgsConstructor
public class AdminRecipeController {

    private final AdminRecipeService adminRecipeService;

    /**
     * Tìm kiếm và phân trang danh sách công thức quản trị (bao gồm cả bản nháp và đã xuất bản).
     *
     * @param keyword từ khóa tìm theo tiêu đề
     * @param status trạng thái lọc tùy chọn
     * @param page chỉ số trang bắt đầu từ 0
     * @param size số lượng phần tử mỗi trang (mặc định 20, tối đa 50)
     * @return phản hồi phân trang tóm tắt công thức
     */
    @GetMapping
    public ResponseEntity<PageResponse<AdminRecipeSummaryResponse>> search(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) RecipeStatus status,
        @RequestParam(defaultValue = "0")
        @Min(value = 0, message = "Chỉ số trang phải lớn hơn hoặc bằng 0") int page,
        @RequestParam(defaultValue = "20")
        @Min(value = 1, message = "Kích thước trang phải lớn hơn hoặc bằng 1")
        @Max(value = 50, message = "Kích thước trang không được vượt quá 50") int size
    ) {
        return ResponseEntity.ok(adminRecipeService.search(keyword, status, page, size));
    }

    /**
     * Lấy chi tiết đầy đủ một công thức theo id cho quản trị viên.
     *
     * @param id mã định danh công thức
     * @return phản hồi chi tiết công thức quản trị
     */
    @GetMapping("/{id}")
    public ResponseEntity<AdminRecipeDetailResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(adminRecipeService.getById(id));
    }

    /**
     * Tạo mới một công thức làm bánh.
     *
     * @param request dữ liệu công thức cần tạo
     * @return phản hồi 201 kèm header Location và chi tiết công thức
     */
    @PostMapping
    public ResponseEntity<AdminRecipeDetailResponse> create(
        @Valid @RequestBody RecipeCreateRequest request
    ) {
        AdminRecipeDetailResponse created = adminRecipeService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(created.getId())
            .toUri();
        return ResponseEntity.created(location).body(created);
    }

    /**
     * Cập nhật toàn bộ thông tin một công thức theo id.
     *
     * @param id mã định danh công thức
     * @param request dữ liệu công thức thay thế
     * @return phản hồi chi tiết công thức sau khi cập nhật
     */
    @PutMapping("/{id}")
    public ResponseEntity<AdminRecipeDetailResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody RecipeCreateRequest request
    ) {
        return ResponseEntity.ok(adminRecipeService.update(id, request));
    }

    /**
     * Xóa công thức theo id.
     *
     * @param id mã định danh công thức
     * @return phản hồi 204 không nội dung
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        adminRecipeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Cập nhật trạng thái xuất bản (DRAFT hoặc PUBLISHED) của công thức.
     *
     * @param id mã định danh công thức
     * @param request yêu cầu trạng thái mới
     * @return phản hồi chi tiết công thức sau khi đổi trạng thái
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<AdminRecipeDetailResponse> updateStatus(
        @PathVariable Long id,
        @Valid @RequestBody RecipeStatusRequest request
    ) {
        return ResponseEntity.ok(adminRecipeService.updateStatus(id, request));
    }
}
