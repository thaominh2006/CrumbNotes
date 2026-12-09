package com.example.crumbnotes.repository;

import com.example.crumbnotes.entity.Ingredient;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository truy xuất dữ liệu cho thực thể nguyên liệu.
 */
public interface IngredientRepository extends JpaRepository<Ingredient, Long> {
}
