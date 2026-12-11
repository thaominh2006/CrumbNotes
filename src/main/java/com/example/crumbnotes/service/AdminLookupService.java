package com.example.crumbnotes.service;

import com.example.crumbnotes.entity.Ingredient;
import com.example.crumbnotes.entity.Tag;
import com.example.crumbnotes.repository.IngredientRepository;
import com.example.crumbnotes.repository.TagRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Service cung cấp dữ liệu gợi ý thẻ và nguyên liệu cho biểu mẫu quản trị.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminLookupService {

    private final TagRepository tagRepository;
    private final IngredientRepository ingredientRepository;

    /**
     * Lấy danh sách tên toàn bộ thẻ đã sắp xếp theo bảng chữ cái.
     *
     * @return danh sách tên thẻ
     */
    public List<String> findAllTagNames() {
        return tagRepository.findAllByOrderByNameAsc().stream()
            .map(Tag::getName)
            .toList();
    }

    /**
     * Tìm tối đa 20 tên nguyên liệu khớp từ khóa, sắp xếp theo tên tăng dần.
     *
     * @param keyword từ khóa tìm kiếm tùy chọn
     * @return danh sách tên nguyên liệu gợi ý
     */
    public List<String> searchIngredientNames(String keyword) {
        List<Ingredient> ingredients = StringUtils.hasText(keyword)
            ? ingredientRepository.findTop20ByNameContainingIgnoreCaseOrderByNameAsc(keyword.trim())
            : ingredientRepository.findTop20ByOrderByNameAsc();

        return ingredients.stream()
            .map(Ingredient::getName)
            .toList();
    }
}
