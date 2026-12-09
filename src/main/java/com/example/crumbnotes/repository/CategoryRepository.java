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
}
