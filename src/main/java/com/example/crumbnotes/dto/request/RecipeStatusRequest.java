package com.example.crumbnotes.dto.request;

import com.example.crumbnotes.entity.enums.RecipeStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO chứa yêu cầu thay đổi trạng thái xuất bản của công thức.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RecipeStatusRequest {

    @NotNull(message = "Trạng thái công thức không được để trống")
    private RecipeStatus status;
}
