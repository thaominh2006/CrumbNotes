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

    /**
     * Tìm công thức theo id và tải sẵn danh mục cùng thẻ gắn nhãn phục vụ màn hình quản trị.
     *
     * @param id mã định danh công thức
     * @return công thức nếu tồn tại
     */
    @EntityGraph(attributePaths = {"categories", "tags"})
    Optional<Recipe> findWithAssociationsById(Long id);

    /**
     * Kiểm tra xem slug công thức đã tồn tại hay chưa.
     *
     * @param slug chuỗi định danh URL cần kiểm tra
     * @return true nếu đã tồn tại
     */
    boolean existsBySlug(String slug);

    /**
     * Kiểm tra xem slug công thức đã thuộc về công thức khác hay chưa.
     *
     * @param slug chuỗi định danh URL cần kiểm tra
     * @param id mã định danh công thức hiện tại cần loại trừ
     * @return true nếu đã thuộc về công thức khác
     */
    boolean existsBySlugAndIdNot(String slug, Long id);

    /**
     * Kiểm tra xem danh mục có đang được gắn cho công thức nào hay không.
     *
     * @param categoryId mã định danh danh mục
     * @return true nếu có ít nhất một công thức sử dụng danh mục này
     */
    boolean existsByCategoriesId(Long categoryId);
}
