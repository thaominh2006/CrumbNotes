package com.example.crumbnotes.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Thực thể đại diện cho một bước thực hiện trong công thức làm bánh.
 */
@Entity
@Table(
    name = "recipe_step",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_step_recipe_order",
        columnNames = {"recipe_id", "step_order"}
    )
)
@Getter
@Setter
@NoArgsConstructor
public class RecipeStep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipe_id", nullable = false)
    private Recipe recipe;

    /**
     * Số thứ tự của bước trong công thức, duy nhất theo từng công thức.
     */
    @Column(name = "step_order", nullable = false)
    private int stepOrder;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    /**
     * Mốc thời gian bắt đầu tính bằng giây trong video hướng dẫn cho bước này.
     */
    @Column(name = "video_start_second")
    private Integer videoStartSecond;

    /**
     * Thời gian đếm ngược tính bằng giây dành cho bộ hẹn giờ ở bước này.
     */
    @Column(name = "timer_seconds")
    private Integer timerSeconds;

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof RecipeStep other)) {
            return false;
        }
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
