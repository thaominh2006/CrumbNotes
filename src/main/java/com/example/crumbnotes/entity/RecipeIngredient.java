package com.example.crumbnotes.entity;

import com.example.crumbnotes.entity.enums.IngredientUnit;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Thực thể đại diện cho một dòng nguyên liệu và định lượng trong công thức.
 */
@Entity
@Table(
    name = "recipe_ingredient",
    indexes = {
        @Index(name = "idx_ri_recipe", columnList = "recipe_id, sort_order"),
        @Index(name = "idx_ri_ingredient", columnList = "ingredient_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
public class RecipeIngredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipe_id", nullable = false)
    private Recipe recipe;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ingredient_id", nullable = false)
    private Ingredient ingredient;

    /**
     * Số lượng nguyên liệu lưu dạng số để có thể nhân theo khẩu phần.
     */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private IngredientUnit unit;

    /**
     * Ghi chú bổ sung cách sơ chế hoặc trạng thái nguyên liệu.
     */
    @Column(length = 255)
    private String note;

    /**
     * Tên nhóm nguyên liệu, ví dụ phần vỏ hoặc phần nhân.
     */
    @Column(name = "group_name", length = 100)
    private String groupName;

    /**
     * Thứ tự hiển thị của nguyên liệu trong công thức.
     */
    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof RecipeIngredient other)) {
            return false;
        }
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
