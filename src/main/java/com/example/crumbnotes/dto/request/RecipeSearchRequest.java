package com.example.crumbnotes.dto.request;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO chứa các tiêu chí tìm kiếm, lọc và phân trang công thức làm bánh.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RecipeSearchRequest {

    /**
     * Từ khóa tìm kiếm theo tiêu đề hoặc mô tả công thức.
     */
    private String keyword;

    /**
     * Slug của danh mục cần lọc.
     */
    private String category;

    private RecipeOrigin origin;

    private Difficulty difficulty;

    /**
     * Tổng thời gian thực hiện tối đa (tính bằng phút).
     */
    @Min(value = 1, message = "Số phút tối đa phải lớn hơn hoặc bằng 1")
    private Integer maxMinutes;

    private Boolean needsOven;

    /**
     * Khi là true, chỉ trả về các công thức có video hướng dẫn.
     */
    private Boolean hasVideo;

    /**
     * Danh sách slug cần lấy (phục vụ trang yêu thích), tối đa 50 phần tử.
     */
    @Size(max = 50, message = "Chỉ được lấy tối đa 50 công thức theo danh sách slug")
    private List<String> slugs;

    /**
     * Chỉ số trang bắt đầu từ 0.
     */
    @Min(value = 0, message = "Chỉ số trang phải lớn hơn hoặc bằng 0")
    private int page = 0;

    /**
     * Số lượng công thức trên mỗi trang.
     */
    @Min(value = 1, message = "Kích thước trang phải lớn hơn hoặc bằng 1")
    @Max(value = 50, message = "Kích thước trang không được vượt quá 50")
    private int size = 12;
}
