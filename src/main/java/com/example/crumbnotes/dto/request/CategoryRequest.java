package com.example.crumbnotes.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO chứa dữ liệu tạo mới hoặc cập nhật danh mục công thức.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CategoryRequest {

    @NotBlank(message = "Tên danh mục không được để trống")
    @Size(max = 100, message = "Tên danh mục tối đa 100 ký tự")
    private String name;

    @Size(max = 120, message = "Slug danh mục tối đa 120 ký tự")
    @Pattern(
        regexp = "^(\\s*|[a-z0-9]+(-[a-z0-9]+)*)$",
        message = "Slug chỉ được gồm chữ thường không dấu, số và dấu gạch ngang"
    )
    private String slug;

    @Size(max = 500, message = "Mô tả danh mục tối đa 500 ký tự")
    private String description;
}
