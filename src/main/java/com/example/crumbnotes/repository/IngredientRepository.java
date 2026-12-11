package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.Ingredient;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository truy xuất dữ liệu cho thực thể nguyên liệu.
 */
public interface IngredientRepository extends JpaRepository<Ingredient, Long> {

    /**
     * Tìm nguyên liệu theo tên không phân biệt hoa thường.
     *
     * @param name tên nguyên liệu cần tìm
     * @return nguyên liệu nếu tồn tại
     */
    Optional<Ingredient> findByNameIgnoreCase(String name);

    /**
     * Tìm tối đa 20 nguyên liệu có tên chứa từ khóa, sắp xếp theo tên tăng dần.
     *
     * @param keyword từ khóa tìm kiếm theo tên
     * @return danh sách tối đa 20 nguyên liệu khớp từ khóa
     */
    List<Ingredient> findTop20ByNameContainingIgnoreCaseOrderByNameAsc(String keyword);

    /**
     * Lấy tối đa 20 nguyên liệu đầu tiên sắp xếp theo tên tăng dần.
     *
     * @return danh sách tối đa 20 nguyên liệu
     */
    List<Ingredient> findTop20ByOrderByNameAsc();
}
