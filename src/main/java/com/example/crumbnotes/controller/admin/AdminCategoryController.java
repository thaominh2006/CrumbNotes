package com.example.crumbnotes.controller.admin;

import com.example.crumbnotes.dto.request.CategoryRequest;
import com.example.crumbnotes.dto.response.CategoryResponse;
import com.example.crumbnotes.service.AdminCategoryService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Controller quản trị danh mục công thức làm bánh.
 */
@RestController
@RequestMapping("/api/admin/categories")
@RequiredArgsConstructor
public class AdminCategoryController {

    private final AdminCategoryService adminCategoryService;

    /**
     * Lấy danh sách toàn bộ danh mục sắp xếp theo tên.
     *
     * @return danh sách DTO danh mục
     */
    @GetMapping
    public ResponseEntity<List<CategoryResponse>> findAll() {
        return ResponseEntity.ok(adminCategoryService.findAll());
    }

    /**
     * Tạo mới một danh mục công thức.
     *
     * @param request dữ liệu danh mục
     * @return phản hồi 201 kèm thông tin danh mục mới
     */
    @PostMapping
    public ResponseEntity<CategoryResponse> create(@Valid @RequestBody CategoryRequest request) {
        CategoryResponse created = adminCategoryService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(created.getId())
            .toUri();
        return ResponseEntity.created(location).body(created);
    }

    /**
     * Cập nhật danh mục theo id.
     *
     * @param id mã định danh danh mục
     * @param request dữ liệu cập nhật
     * @return phản hồi danh mục sau cập nhật
     */
    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> update(
        @PathVariable Long id,
        @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(adminCategoryService.update(id, request));
    }

    /**
     * Xóa danh mục theo id.
     *
     * @param id mã định danh danh mục
     * @return phản hồi 204 không nội dung
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        adminCategoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
