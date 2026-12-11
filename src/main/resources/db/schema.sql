-- Script schema MySQL cho cơ sở dữ liệu Crumb Notes sẽ được dán tại đây.
CREATE DATABASE IF NOT EXISTS crumb_notes
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE crumb_notes;

-- Danh muc banh (banh truyen thong, banh Au, banh khong can lo, ...)
CREATE TABLE category (
                          id          BIGINT       NOT NULL AUTO_INCREMENT,
                          name        VARCHAR(100) NOT NULL,
                          slug        VARCHAR(120) NOT NULL,
                          description VARCHAR(500) NULL,
                          created_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                          updated_at  DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                          PRIMARY KEY (id),
                          UNIQUE KEY uk_category_slug (slug)
) ENGINE=InnoDB;

-- The (it duong, tre em lam duoc, Trung thu, ...)
CREATE TABLE tag (
                     id         BIGINT       NOT NULL AUTO_INCREMENT,
                     name       VARCHAR(100) NOT NULL,
                     slug       VARCHAR(120) NOT NULL,
                     created_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                     updated_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                     PRIMARY KEY (id),
                     UNIQUE KEY uk_tag_slug (slug)
) ENGINE=InnoDB;

-- Nguyen lieu dung chung (bot mi so 8, trung ga, bo lat, ...)
CREATE TABLE ingredient (
                            id         BIGINT       NOT NULL AUTO_INCREMENT,
                            name       VARCHAR(150) NOT NULL,
                            created_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                            updated_at DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                            PRIMARY KEY (id),
                            UNIQUE KEY uk_ingredient_name (name)
) ENGINE=InnoDB;

-- Cong thuc
CREATE TABLE recipe (
                        id             BIGINT       NOT NULL AUTO_INCREMENT,
                        title          VARCHAR(200) NOT NULL,
                        slug           VARCHAR(220) NOT NULL,
                        description    TEXT         NULL,
                        origin         VARCHAR(20)  NOT NULL,             -- VIET_NAM | QUOC_TE
                        difficulty     VARCHAR(20)  NOT NULL,             -- EASY | MEDIUM | HARD
                        prep_minutes   INT          NOT NULL DEFAULT 0,
                        bake_minutes   INT          NOT NULL DEFAULT 0,
                        base_servings  INT          NOT NULL DEFAULT 1,
                        needs_oven     TINYINT(1)   NOT NULL DEFAULT 1,
                        thumbnail_url  VARCHAR(500) NULL,
                        video_url      VARCHAR(500) NULL,
                        status         VARCHAR(20)  NOT NULL DEFAULT 'DRAFT', -- DRAFT | PUBLISHED
                        created_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                        updated_at     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                        PRIMARY KEY (id),
                        UNIQUE KEY uk_recipe_slug (slug),
                        KEY idx_recipe_status_origin (status, origin),
                        KEY idx_recipe_difficulty (difficulty),
                        FULLTEXT KEY ft_recipe_title_desc (title, description),
                        CONSTRAINT chk_recipe_servings CHECK (base_servings > 0)
) ENGINE=InnoDB;

-- Cong thuc <-> Danh muc (nhieu-nhieu)
CREATE TABLE recipe_category (
                                 recipe_id   BIGINT NOT NULL,
                                 category_id BIGINT NOT NULL,
                                 PRIMARY KEY (recipe_id, category_id),
                                 KEY idx_rc_category (category_id),
                                 CONSTRAINT fk_rc_recipe   FOREIGN KEY (recipe_id)   REFERENCES recipe (id)   ON DELETE CASCADE,
                                 CONSTRAINT fk_rc_category FOREIGN KEY (category_id) REFERENCES category (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Cong thuc <-> The (nhieu-nhieu)
CREATE TABLE recipe_tag (
                            recipe_id BIGINT NOT NULL,
                            tag_id    BIGINT NOT NULL,
                            PRIMARY KEY (recipe_id, tag_id),
                            KEY idx_rt_tag (tag_id),
                            CONSTRAINT fk_rt_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE,
                            CONSTRAINT fk_rt_tag    FOREIGN KEY (tag_id)    REFERENCES tag (id)    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Nguyen lieu cua tung cong thuc (luong luu dang so de co the nhan theo khau phan)
CREATE TABLE recipe_ingredient (
                                   id            BIGINT        NOT NULL AUTO_INCREMENT,
                                   recipe_id     BIGINT        NOT NULL,
                                   ingredient_id BIGINT        NOT NULL,
                                   amount        DECIMAL(10,2) NOT NULL,
                                   unit          VARCHAR(20)   NOT NULL,             -- G | ML | PIECE | TBSP | TSP | CUP | PINCH
                                   note          VARCHAR(255)  NULL,                 -- vi du: "de nhiet do phong"
                                   group_name    VARCHAR(100)  NULL,                 -- vi du: "Phan vo", "Phan nhan"
                                   sort_order    INT           NOT NULL DEFAULT 0,
                                   PRIMARY KEY (id),
                                   KEY idx_ri_recipe (recipe_id, sort_order),
                                   KEY idx_ri_ingredient (ingredient_id),
                                   CONSTRAINT fk_ri_recipe     FOREIGN KEY (recipe_id)     REFERENCES recipe (id)     ON DELETE CASCADE,
                                   CONSTRAINT fk_ri_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredient (id),
                                   CONSTRAINT chk_ri_amount CHECK (amount > 0)
) ENGINE=InnoDB;

-- Cac buoc lam
CREATE TABLE recipe_step (
                             id                 BIGINT       NOT NULL AUTO_INCREMENT,
                             recipe_id          BIGINT       NOT NULL,
                             step_order         INT          NOT NULL,
                             content            TEXT         NOT NULL,
                             image_url          VARCHAR(500) NULL,
                             video_start_second INT          NULL,             -- bam vao buoc thi video nhay den giay nay
                             timer_seconds      INT          NULL,             -- danh cho bo hen gio o ban sau
                             PRIMARY KEY (id),
                             UNIQUE KEY uk_step_recipe_order (recipe_id, step_order),
                             CONSTRAINT fk_step_recipe FOREIGN KEY (recipe_id) REFERENCES recipe (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tai khoan quan tri vien
CREATE TABLE admin_user (
    id BIGINT NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_ADMIN',
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_admin_user_username (username)
) ENGINE=InnoDB;