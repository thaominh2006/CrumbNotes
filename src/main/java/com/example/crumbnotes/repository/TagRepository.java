package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.Tag;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository truy xuất dữ liệu cho thực thể thẻ gắn nhãn.
 */
public interface TagRepository extends JpaRepository<Tag, Long> {
}
