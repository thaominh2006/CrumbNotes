package com.example.crumbnotes.dto.request;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.IngredientUnit;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * DTO chứa dữ liệu yêu cầu dùng chung cho cả tạo mới (POST) và cập nhật toàn bộ (PUT) công thức làm bánh.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RecipeCreateRequest {

    @NotBlank(message = "Tiêu đề công thức không được để trống")
    @Size(max = 200, message = "Tiêu đề công thức tối đa 200 ký tự")
    private String title;

    @Size(max = 220, message = "Slug công thức tối đa 220 ký tự")
    @Pattern(
        regexp = "^(\\s*|[a-z0-9]+(-[a-z0-9]+)*)$",
        message = "Slug chỉ được gồm chữ thường không dấu, số và dấu gạch ngang"
    )
    private String slug;

    @Size(max = 5000, message = "Mô tả công thức tối đa 5000 ký tự")
    private String description;

    @NotNull(message = "Nguồn gốc công thức không được để trống")
    private RecipeOrigin origin;

    @NotNull(message = "Độ khó công thức không được để trống")
    private Difficulty difficulty;

    @NotNull(message = "Thời gian chuẩn bị không được để trống")
    @Min(value = 0, message = "Thời gian chuẩn bị phải từ 0 đến 1440 phút")
    @Max(value = 1440, message = "Thời gian chuẩn bị phải từ 0 đến 1440 phút")
    private Integer prepMinutes;

    @NotNull(message = "Thời gian nướng không được để trống")
    @Min(value = 0, message = "Thời gian nướng phải từ 0 đến 1440 phút")
    @Max(value = 1440, message = "Thời gian nướng phải từ 0 đến 1440 phút")
    private Integer bakeMinutes;

    @NotNull(message = "Số khẩu phần gốc không được để trống")
    @Min(value = 1, message = "Số khẩu phần gốc phải từ 1 đến 100")
    @Max(value = 100, message = "Số khẩu phần gốc phải từ 1 đến 100")
    private Integer baseServings;

    @NotNull(message = "Thông tin cần lò nướng không được để trống")
    private Boolean needsOven;

    @Size(max = 500, message = "Đường dẫn ảnh đại diện tối đa 500 ký tự")
    private String thumbnailUrl;

    @Size(max = 500, message = "Đường dẫn video tối đa 500 ký tự")
    @Pattern(
        regexp = "^(\\s*|https?://.+)$",
        message = "Đường dẫn video phải bắt đầu bằng http:// hoặc https://"
    )
    private String videoUrl;

    private RecipeStatus status = RecipeStatus.DRAFT;

    private List<@NotNull(message = "Mã danh mục không được rỗng") Long> categoryIds = new ArrayList<>();

    @Size(max = 20, message = "Mỗi công thức chỉ được gắn tối đa 20 thẻ")
    private List<
        @NotBlank(message = "Tên thẻ không được để trống")
        @Size(max = 100, message = "Tên thẻ tối đa 100 ký tự")
        String
    > tagNames = new ArrayList<>();

    @Valid
    private List<IngredientItem> ingredients = new ArrayList<>();

    @Valid
    private List<StepItem> steps = new ArrayList<>();

    /**
     * Thông tin một dòng nguyên liệu gửi lên khi tạo hoặc cập nhật công thức.
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IngredientItem {

        @NotBlank(message = "Tên nguyên liệu không được để trống")
        @Size(max = 150, message = "Tên nguyên liệu tối đa 150 ký tự")
        private String ingredientName;

        @NotNull(message = "Định lượng nguyên liệu không được để trống")
        @DecimalMin(value = "0", inclusive = false, message = "Định lượng nguyên liệu phải lớn hơn 0")
        @DecimalMax(value = "99999999.99", message = "Định lượng nguyên liệu tối đa 99999999.99")
        private BigDecimal amount;

        @NotNull(message = "Đơn vị nguyên liệu không được để trống")
        private IngredientUnit unit;

        @Size(max = 255, message = "Ghi chú nguyên liệu tối đa 255 ký tự")
        private String note;

        @Size(max = 100, message = "Tên nhóm nguyên liệu tối đa 100 ký tự")
        private String groupName;
    }

    /**
     * Thông tin một bước thực hiện gửi lên khi tạo hoặc cập nhật công thức.
     */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StepItem {

        @NotBlank(message = "Nội dung bước thực hiện không được để trống")
        @Size(max = 5000, message = "Nội dung bước thực hiện tối đa 5000 ký tự")
        private String content;

        @Size(max = 500, message = "Đường dẫn ảnh minh họa bước tối đa 500 ký tự")
        private String imageUrl;

        @Min(value = 0, message = "Thời điểm bắt đầu video phải lớn hơn hoặc bằng 0")
        private Integer videoStartSecond;

        @Min(value = 0, message = "Thời gian hẹn giờ phải lớn hơn hoặc bằng 0")
        private Integer timerSeconds;
    }
}
