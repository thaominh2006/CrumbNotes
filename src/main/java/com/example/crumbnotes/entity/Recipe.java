package com.example.crumbnotes.entity;

import com.example.crumbnotes.entity.enums.Difficulty;
import com.example.crumbnotes.entity.enums.RecipeOrigin;
import com.example.crumbnotes.entity.enums.RecipeStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Thực thể đại diện cho công thức làm bánh.
 */
@Entity
@Table(
    name = "recipe",
    uniqueConstraints = @UniqueConstraint(name = "uk_recipe_slug", columnNames = "slug"),
    indexes = {
        @Index(name = "idx_recipe_status_origin", columnList = "status, origin"),
        @Index(name = "idx_recipe_difficulty", columnList = "difficulty")
    }
)
@Getter
@Setter
@NoArgsConstructor
public class Recipe extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    /**
     * Chuỗi định danh thân thiện URL, duy nhất cho mỗi công thức.
     */
    @Column(nullable = false, length = 220)
    private String slug;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RecipeOrigin origin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Difficulty difficulty;

    /**
     * Thời gian chuẩn bị nguyên liệu, tính bằng phút.
     */
    @Column(name = "prep_minutes", nullable = false)
    private int prepMinutes;

    /**
     * Thời gian nướng hoặc chế biến, tính bằng phút.
     */
    @Column(name = "bake_minutes", nullable = false)
    private int bakeMinutes;

    /**
     * Số khẩu phần mặc định làm cơ sở quy đổi định lượng nguyên liệu.
     */
    @Column(name = "base_servings", nullable = false)
    private int baseServings = 1;

    /**
     * Đánh dấu công thức có cần sử dụng lò nướng hay không.
     */
    @Column(name = "needs_oven", nullable = false)
    private boolean needsOven = true;

    @Column(name = "thumbnail_url", length = 500)
    private String thumbnailUrl;

    @Column(name = "video_url", length = 500)
    private String videoUrl;

    /**
     * Trạng thái xuất bản của công thức, mặc định là bản nháp.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RecipeStatus status = RecipeStatus.DRAFT;

    @ManyToMany
    @JoinTable(
        name = "recipe_category",
        joinColumns = @JoinColumn(name = "recipe_id"),
        inverseJoinColumns = @JoinColumn(name = "category_id")
    )
    private Set<Category> categories = new HashSet<>();

    @ManyToMany
    @JoinTable(
        name = "recipe_tag",
        joinColumns = @JoinColumn(name = "recipe_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new HashSet<>();

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<RecipeIngredient> ingredients = new ArrayList<>();

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("stepOrder ASC")
    private List<RecipeStep> steps = new ArrayList<>();

    /**
     * Thêm nguyên liệu vào công thức và đồng bộ quan hệ hai chiều.
     *
     * @param ingredient dòng nguyên liệu cần thêm
     */
    public void addIngredient(RecipeIngredient ingredient) {
        ingredients.add(ingredient);
        ingredient.setRecipe(this);
    }

    /**
     * Xóa nguyên liệu khỏi công thức và đồng bộ quan hệ hai chiều.
     *
     * @param ingredient dòng nguyên liệu cần xóa
     */
    public void removeIngredient(RecipeIngredient ingredient) {
        ingredients.remove(ingredient);
        ingredient.setRecipe(null);
    }

    /**
     * Thêm bước thực hiện vào công thức và đồng bộ quan hệ hai chiều.
     *
     * @param step bước thực hiện cần thêm
     */
    public void addStep(RecipeStep step) {
        steps.add(step);
        step.setRecipe(this);
    }

    /**
     * Xóa bước thực hiện khỏi công thức và đồng bộ quan hệ hai chiều.
     *
     * @param step bước thực hiện cần xóa
     */
    public void removeStep(RecipeStep step) {
        steps.remove(step);
        step.setRecipe(null);
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Recipe other)) {
            return false;
        }
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
