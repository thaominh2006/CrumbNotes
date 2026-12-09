package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.Recipe;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

/**
 * Repository truy xuất dữ liệu cho thực thể công thức làm bánh.
 */
public interface RecipeRepository extends JpaRepository<Recipe, Long>, JpaSpecificationExecutor<Recipe> {

    /**
     * Tìm công thức theo slug và trạng thái xuất bản, tải sẵn danh mục và thẻ gắn nhãn.
     *
     * @param slug chuỗi định danh URL của công thức
     * @param status trạng thái xuất bản cần lọc
     * @return công thức nếu tồn tại
     */
    @EntityGraph(attributePaths = {"categories", "tags"})
    Optional<Recipe> findBySlugAndStatus(String slug, RecipeStatus status);
}
