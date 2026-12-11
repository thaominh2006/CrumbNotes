package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.Tag;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository truy xuất dữ liệu cho thực thể thẻ gắn nhãn.
 */
public interface TagRepository extends JpaRepository<Tag, Long> {

    /**
     * Tìm thẻ theo tên không phân biệt hoa thường.
     *
     * @param name tên thẻ cần tìm
     * @return thẻ nếu tồn tại
     */
    Optional<Tag> findByNameIgnoreCase(String name);

    /**
     * Kiểm tra xem slug thẻ đã tồn tại hay chưa.
     *
     * @param slug chuỗi định danh URL cần kiểm tra
     * @return true nếu đã tồn tại
     */
    boolean existsBySlug(String slug);

    /**
     * Lấy toàn bộ thẻ và sắp xếp theo tên tăng dần.
     *
     * @return danh sách thẻ đã sắp xếp
     */
    List<Tag> findAllByOrderByNameAsc();
}
