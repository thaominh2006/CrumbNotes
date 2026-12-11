package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.Category;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository truy xuất dữ liệu cho thực thể danh mục.
 */
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * Lấy toàn bộ danh mục và sắp xếp theo tên tăng dần.
     *
     * @return danh sách danh mục đã sắp xếp theo tên
     */
    List<Category> findAllByOrderByNameAsc();

    /**
     * Kiểm tra xem slug danh mục đã tồn tại hay chưa.
     *
     * @param slug chuỗi định danh URL cần kiểm tra
     * @return true nếu đã tồn tại
     */
    boolean existsBySlug(String slug);

    /**
     * Kiểm tra xem slug danh mục đã thuộc về danh mục khác hay chưa.
     *
     * @param slug chuỗi định danh URL cần kiểm tra
     * @param id mã định danh danh mục hiện tại cần loại trừ
     * @return true nếu đã thuộc về danh mục khác
     */
    boolean existsBySlugAndIdNot(String slug, Long id);
}
