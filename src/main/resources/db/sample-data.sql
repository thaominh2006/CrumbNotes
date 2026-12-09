USE crumb_notes;

INSERT INTO category (name, slug) VALUES
                                      ('Bánh truyền thống Việt Nam', 'banh-truyen-thong-viet-nam'),
                                      ('Bánh Âu', 'banh-au'),
                                      ('Bánh không cần lò nướng', 'banh-khong-can-lo-nuong');

INSERT INTO tag (name, slug) VALUES
                                 ('Cho người mới bắt đầu', 'nguoi-moi-bat-dau'),
                                 ('Ít đường', 'it-duong');

INSERT INTO ingredient (name) VALUES
                                  ('Bột mì đa dụng'), ('Trứng gà'), ('Đường cát'), ('Bơ lạt'),
                                  ('Sữa tươi không đường'), ('Kem tươi'), ('Gelatin');

-- Công thức 1: bánh bông lan trứng muối (cần lò)
INSERT INTO recipe (title, slug, description, origin, difficulty, prep_minutes, bake_minutes,
                    base_servings, needs_oven, status)
VALUES ('Bánh bông lan trứng muối', 'banh-bong-lan-trung-muoi',
        'Bánh bông lan mềm xốp, ăn kèm ruốc và sốt phô mai.',
        'VIET_NAM', 'MEDIUM', 30, 35, 8, 1, 'PUBLISHED');
SET @rid1 = LAST_INSERT_ID();

INSERT INTO recipe_category VALUES (@rid1, (SELECT id FROM category WHERE slug = 'banh-truyen-thong-viet-nam'));
INSERT INTO recipe_tag VALUES (@rid1, (SELECT id FROM tag WHERE slug = 'nguoi-moi-bat-dau'));

INSERT INTO recipe_ingredient (recipe_id, ingredient_id, amount, unit, sort_order) VALUES
                                                                                       (@rid1, (SELECT id FROM ingredient WHERE name = 'Bột mì đa dụng'), 100, 'G', 1),
                                                                                       (@rid1, (SELECT id FROM ingredient WHERE name = 'Trứng gà'), 4, 'PIECE', 2),
                                                                                       (@rid1, (SELECT id FROM ingredient WHERE name = 'Đường cát'), 80, 'G', 3);

INSERT INTO recipe_step (recipe_id, step_order, content, timer_seconds) VALUES
                                                                            (@rid1, 1, 'Tách lòng đỏ và lòng trắng trứng, giữ dụng cụ khô ráo, không dính dầu.', NULL),
                                                                            (@rid1, 2, 'Nướng bánh ở 160 độ C trong 35 phút.', 2100);

-- Công thức 2: panna cotta (không cần lò, nguồn gốc quốc tế)
INSERT INTO recipe (title, slug, description, origin, difficulty, prep_minutes, bake_minutes,
                    base_servings, needs_oven, status)
VALUES ('Panna cotta kem tươi', 'panna-cotta-kem-tuoi',
        'Món tráng miệng kiểu Ý mịn mát, không cần lò nướng.',
        'QUOC_TE', 'EASY', 15, 0, 4, 0, 'PUBLISHED');
SET @rid2 = LAST_INSERT_ID();

INSERT INTO recipe_category VALUES (@rid2, (SELECT id FROM category WHERE slug = 'banh-au'));
INSERT INTO recipe_category VALUES (@rid2, (SELECT id FROM category WHERE slug = 'banh-khong-can-lo-nuong'));
INSERT INTO recipe_tag VALUES (@rid2, (SELECT id FROM tag WHERE slug = 'nguoi-moi-bat-dau'));
INSERT INTO recipe_tag VALUES (@rid2, (SELECT id FROM tag WHERE slug = 'it-duong'));

INSERT INTO recipe_ingredient (recipe_id, ingredient_id, amount, unit, sort_order) VALUES
                                                                                       (@rid2, (SELECT id FROM ingredient WHERE name = 'Kem tươi'), 300, 'ML', 1),
                                                                                       (@rid2, (SELECT id FROM ingredient WHERE name = 'Sữa tươi không đường'), 100, 'ML', 2),
                                                                                       (@rid2, (SELECT id FROM ingredient WHERE name = 'Đường cát'), 40, 'G', 3),
                                                                                       (@rid2, (SELECT id FROM ingredient WHERE name = 'Gelatin'), 6, 'G', 4);

INSERT INTO recipe_step (recipe_id, step_order, content, timer_seconds) VALUES
                                                                            (@rid2, 1, 'Ngâm gelatin trong nước lạnh cho mềm.', 300),
                                                                            (@rid2, 2, 'Đun kem tươi, sữa và đường đến khi đường tan, tắt bếp rồi cho gelatin vào khuấy tan.', NULL),
                                                                            (@rid2, 3, 'Rót ra ly, để nguội rồi cho vào ngăn mát tủ lạnh ít nhất 4 tiếng.', 14400);