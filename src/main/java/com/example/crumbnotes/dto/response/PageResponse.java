package com.example.crumbnotes.dto.response;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Page;

/**
 * DTO chuẩn hóa dữ liệu phân trang trả về cho client.
 *
 * @param <T> kiểu dữ liệu của từng phần tử trong trang
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PageResponse<T> {

    private List<T> content;

    private int page;

    private int size;

    private long totalElements;

    private int totalPages;

    private boolean last;

    /**
     * Khởi tạo {@link PageResponse} từ đối tượng {@link Page} của Spring Data.
     *
     * @param page đối tượng trang kết quả truy vấn
     * @param <T> kiểu dữ liệu phần tử
     * @return đối tượng phản hồi phân trang
     */
    public static <T> PageResponse<T> from(Page<T> page) {
        return PageResponse.<T>builder()
            .content(page.getContent())
            .page(page.getNumber())
            .size(page.getSize())
            .totalElements(page.getTotalElements())
            .totalPages(page.getTotalPages())
            .last(page.isLast())
            .build();
    }
}
