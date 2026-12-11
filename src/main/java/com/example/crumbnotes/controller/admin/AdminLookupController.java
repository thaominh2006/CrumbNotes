package com.example.crumbnotes.controller.admin;

import com.example.crumbnotes.service.AdminLookupService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controller cung cấp dữ liệu gợi ý thẻ và nguyên liệu cho biểu mẫu quản trị.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminLookupController {

    private final AdminLookupService adminLookupService;

    /**
     * Lấy danh sách tên toàn bộ thẻ đã sắp xếp theo tên.
     *
     * @return danh sách tên thẻ
     */
    @GetMapping("/tags")
    public ResponseEntity<List<String>> findAllTags() {
        return ResponseEntity.ok(adminLookupService.findAllTagNames());
    }

    /**
     * Tìm kiếm tối đa 20 tên nguyên liệu khớp từ khóa.
     *
     * @param keyword từ khóa tìm kiếm tùy chọn
     * @return danh sách tên nguyên liệu gợi ý
     */
    @GetMapping("/ingredients")
    public ResponseEntity<List<String>> searchIngredients(
        @RequestParam(required = false) String keyword
    ) {
        return ResponseEntity.ok(adminLookupService.searchIngredientNames(keyword));
    }
}
