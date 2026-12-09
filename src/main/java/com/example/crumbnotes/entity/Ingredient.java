package com.example.crumbnotes.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Thực thể đại diện cho nguyên liệu dùng chung trong các công thức làm bánh.
 */
@Entity
@Table(
    name = "ingredient",
    uniqueConstraints = @UniqueConstraint(name = "uk_ingredient_name", columnNames = "name")
)
@Getter
@Setter
@NoArgsConstructor
public class Ingredient extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Tên nguyên liệu, duy nhất trong danh mục nguyên liệu dùng chung.
     */
    @Column(nullable = false, length = 150)
    private String name;

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Ingredient other)) {
            return false;
        }
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
