-- Sơ đồ 3 tầng (Tầng Trệt, Lầu 1, Lầu 2) với 13 khu vực, 2 cổng và tiện ích.
-- Mỗi tầng dùng hệ tọa độ 1000 x 600; khớp shared/demoMuseumMap.ts.
-- Chạy lại an toàn: cập nhật dữ liệu khu/tầng, chỉ gán vị trí cho hiện vật
-- chưa có tọa độ để không ghi đè vị trí admin đã chỉnh sửa.
INSERT INTO museum_floors (id, name_vi, name_en, flow_direction_vi, flow_direction_en, sort_order)
VALUES
  ('ground_floor', 'Tầng Trệt', 'Ground Floor', '', '', 1),
  ('first_floor', 'Lầu 1', 'First Floor', 'Đi từ cầu thang/khu 6 theo chiều ngược kim đồng hồ qua 8 lên 7, hoặc từ 6 -> 8 -> 7 theo mũi tên đỏ', 'From the stairs/zone 6 go counter-clockwise through 8 to 7, or follow 6 -> 8 -> 7 as marked by the red arrows', 2),
  ('second_floor', 'Lầu 2', 'Second Floor', 'Theo mũi tên đỏ từ 1 -> 5 -> 2 -> 3 -> 4 (theo chiều kim đồng hồ)', 'Follow the red arrows from 1 -> 5 -> 2 -> 3 -> 4 (clockwise)', 3)
ON CONFLICT (id) DO UPDATE SET
  name_vi = EXCLUDED.name_vi,
  name_en = EXCLUDED.name_en,
  flow_direction_vi = EXCLUDED.flow_direction_vi,
  flow_direction_en = EXCLUDED.flow_direction_en,
  sort_order = EXCLUDED.sort_order;

INSERT INTO museum_entrances (id, type_vi, type_en, street, nearby_vi, nearby_en, sort_order)
VALUES
  ('vo-van-tan', 'Lối vào & Lối ra', 'Entrance & Exit', 'Đ. Võ Văn Tần', ARRAY['Quầy vé', 'Khu trưng bày ngoài trời (13)'], ARRAY['Ticket booth', 'Open-air Exhibition (13)'], 1),
  ('le-quy-don', 'Lối ra', 'Exit', 'Đ. Lê Quý Đôn', ARRAY['Quầy giải khát (Museum Coffee)', 'Khu vực Tầng Trệt (10)'], ARRAY['Museum Coffee', 'Ground Floor area (10)'], 2)
ON CONFLICT (id) DO UPDATE SET
  type_vi = EXCLUDED.type_vi,
  type_en = EXCLUDED.type_en,
  street = EXCLUDED.street,
  nearby_vi = EXCLUDED.nearby_vi,
  nearby_en = EXCLUDED.nearby_en,
  sort_order = EXCLUDED.sort_order;

INSERT INTO museum_facilities (id, floor_id, name_vi, name_en, location_note_vi, location_note_en, sort_order)
VALUES
  ('ground-ticket', 'ground_floor', 'Quầy vé', 'Ticket booth', 'Gần cổng Võ Văn Tần', 'Near the Võ Văn Tần gate', 1),
  ('ground-shop', 'ground_floor', 'Quầy hàng lưu niệm', 'Museum Souvenir Shop', 'Trung tâm tòa nhà', 'Center of the building', 2),
  ('ground-coffee', 'ground_floor', 'Quầy giải khát', 'Museum Coffee', 'Góc trên bên phải, gần lối ra Lê Quý Đôn', 'Top right, near the Lê Quý Đôn exit', 3),
  ('ground-wc', 'ground_floor', 'Nhà vệ sinh', 'WC', 'Góc trên bên trái, cạnh khu 11', 'Top left, next to zone 11', 4),
  ('ground-stairs', 'ground_floor', 'Thang máy / Cầu thang', 'Elevator / Stairs', 'Góc trên bên trái', 'Top left', 5),
  ('first-wc', 'first_floor', 'Nhà vệ sinh', 'WC', 'Góc trên bên trái', 'Top left', 1),
  ('first-stairs', 'first_floor', 'Cầu thang / Thang máy', 'Stairs / Elevator', 'Góc trên bên trái', 'Top left', 2),
  ('second-wc', 'second_floor', 'Nhà vệ sinh', 'WC', 'Góc trên bên trái', 'Top left', 1),
  ('second-stairs', 'second_floor', 'Cầu thang / Thang máy', 'Stairs / Elevator', 'Góc trên bên trái', 'Top left', 2)
ON CONFLICT (id) DO UPDATE SET
  floor_id = EXCLUDED.floor_id,
  name_vi = EXCLUDED.name_vi,
  name_en = EXCLUDED.name_en,
  location_note_vi = EXCLUDED.location_note_vi,
  location_note_en = EXCLUDED.location_note_en,
  sort_order = EXCLUDED.sort_order;

INSERT INTO museum_zones (id, floor_id, zone_number, name, short_name, description, title_vi, title_en, location_note, kind, x, y, width, height, color, sort_order)
VALUES
  ('zone-1', 'second_floor', 1, 'Những sự thật lịch sử', 'Khu 1', 'Góc trên bên phải Lầu 2', 'Những sự thật lịch sử', 'Historical Truths', 'Góc trên bên phải Lầu 2', 'gallery', 650, 60, 300, 120, '#C8453B', 1),
  ('zone-2', 'second_floor', 2, 'Hồi niệm (Bộ sưu tập ảnh của các phóng viên chiến trường đã chết trong chiến tranh Đông Dương)', 'Khu 2', 'Góc dưới bên phải Lầu 2', 'Hồi niệm (Bộ sưu tập ảnh của các phóng viên chiến trường đã chết trong chiến tranh Đông Dương)', 'Requiem (Photo collection of war correspondents died in action in Indochina)', 'Góc dưới bên phải Lầu 2', 'gallery', 650, 310, 300, 190, '#C8453B', 2),
  ('zone-3', 'second_floor', 3, 'Việt Nam - Chiến tranh và Hòa bình (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Ishikawa Bunyo)', 'Khu 3', 'Góc dưới bên trái Lầu 2', 'Việt Nam - Chiến tranh và Hòa bình (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Ishikawa Bunyo)', 'Vietnam - War and Peace (Collection of documentary pictures of Japanese photographer Ishikawa Bunyo)', 'Góc dưới bên trái Lầu 2', 'gallery', 250, 310, 350, 190, '#C8453B', 3),
  ('zone-4', 'second_floor', 4, 'Chất độc da cam trong chiến tranh Việt Nam (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Goro Nakamura)', 'Khu 4', 'Phía bên trái Lầu 2, nằm giữa WC và khu 3', 'Chất độc da cam trong chiến tranh Việt Nam (Bộ sưu tập ảnh tư liệu của nhà nhiếp ảnh Nhật Bản Goro Nakamura)', 'Agent Orange during the Vietnam War (Collection of documentary pictures of Japanese photographer Goro Nakamura)', 'Phía bên trái Lầu 2, nằm giữa WC và khu 3', 'gallery', 250, 160, 350, 140, '#C8453B', 4),
  ('zone-5', 'second_floor', 5, '“Bồ câu trắng” - Phòng giáo dục thiếu nhi', 'Khu 5', 'Phía bên phải Lầu 2, nằm giữa khu 1 và khu 2', '“Bồ câu trắng” - Phòng giáo dục thiếu nhi', '"White Doves" - Children''s Education Chamber', 'Phía bên phải Lầu 2, nằm giữa khu 1 và khu 2', 'service', 650, 190, 300, 110, '#3E6FB5', 5),
  ('zone-6', 'first_floor', 6, 'Tội ác chiến tranh xâm lược', 'Khu 6', 'Khu vực lớn ở nửa dưới Lầu 1', 'Tội ác chiến tranh xâm lược', 'War Crimes', 'Khu vực lớn ở nửa dưới Lầu 1', 'gallery', 250, 300, 700, 200, '#C8453B', 6),
  ('zone-7', 'first_floor', 7, 'Hậu quả chất độc da cam trong chiến tranh xâm lược của Mỹ ở Việt Nam', 'Khu 7', 'Góc trên bên phải Lầu 1', 'Hậu quả chất độc da cam trong chiến tranh xâm lược của Mỹ ở Việt Nam', 'Agent Orange Effects', 'Góc trên bên phải Lầu 1', 'gallery', 650, 60, 300, 100, '#C8453B', 7),
  ('zone-8', 'first_floor', 8, 'Hậu quả chất độc da cam qua tranh vẽ của thiếu nhi', 'Khu 8', 'Phía bên phải, nằm giữa khu 6 và khu 7', 'Hậu quả chất độc da cam qua tranh vẽ của thiếu nhi', 'Agent Orange Consequences through Children''s Paintings', 'Phía bên phải, nằm giữa khu 6 và khu 7', 'gallery', 650, 170, 300, 120, '#C8453B', 8),
  ('zone-9', 'first_floor', 9, 'Phòng họp', 'Khu 9', 'Phía trên bên trái, ngay dưới khu WC', 'Phòng họp', 'Conference Room', 'Phía trên bên trái, ngay dưới khu WC', 'service', 250, 60, 350, 100, '#3E6FB5', 9),
  ('zone-10', 'ground_floor', 10, 'Thế giới ủng hộ Việt Nam kháng chiến', 'Khu 10', 'Khu vực chính bên trong Tầng Trệt', 'Thế giới ủng hộ Việt Nam kháng chiến', 'The world supports Vietnam in its resistance to U.S. aggression 1954 - 1975', 'Khu vực chính bên trong Tầng Trệt', 'gallery', 350, 180, 520, 240, '#C8453B', 10),
  ('zone-11', 'ground_floor', 11, 'Phòng triển lãm ngắn ngày', 'Khu 11', 'Phía bên trái Tầng Trệt, ngay dưới khu WC', 'Phòng triển lãm ngắn ngày', 'Temporary Exhibitions', 'Phía bên trái Tầng Trệt, ngay dưới khu WC', 'service', 250, 180, 90, 240, '#3E6FB5', 11),
  ('zone-12', 'ground_floor', 12, 'Chế độ lao tù trong chiến tranh xâm lược Việt Nam', 'Khu 12', 'Khu vực ngoài trời bên trái sân, dọc theo tường phía Tây', 'Chế độ lao tù trong chiến tranh xâm lược Việt Nam', 'Imprisonment system during the Vietnam War', 'Khu vực ngoài trời bên trái sân, dọc theo tường phía Tây', 'gallery', 40, 170, 170, 400, '#C8453B', 12),
  ('zone-13', 'ground_floor', 13, 'Trưng bày ngoài trời', 'Khu 13', 'Sân ngoài trời phía trước, trưng bày máy bay, trực thăng, xe tăng và pháo', 'Trưng bày ngoài trời', 'Open-air Exhibition', 'Sân ngoài trời phía trước, trưng bày máy bay, trực thăng, xe tăng và pháo', 'gallery', 250, 470, 700, 100, '#C8453B', 13)
ON CONFLICT (id) DO UPDATE SET
  floor_id = EXCLUDED.floor_id,
  zone_number = EXCLUDED.zone_number,
  name = EXCLUDED.name,
  short_name = EXCLUDED.short_name,
  description = EXCLUDED.description,
  title_vi = EXCLUDED.title_vi,
  title_en = EXCLUDED.title_en,
  location_note = EXCLUDED.location_note,
  kind = EXCLUDED.kind,
  x = EXCLUDED.x,
  y = EXCLUDED.y,
  width = EXCLUDED.width,
  height = EXCLUDED.height,
  color = EXCLUDED.color,
  sort_order = EXCLUDED.sort_order;

-- Chuyển hiện vật sang khu vực mới trước khi xóa các khu của sơ đồ cũ.
UPDATE artifacts
SET zone_id = positions.zone_id,
    map_x = positions.map_x,
    map_y = positions.map_y,
    updated_at = NOW()
FROM (VALUES
  ('a-1-skyraider', 'zone-13', 330, 505),
  ('f-5a', 'zone-13', 450, 505),
  ('m48-patton', 'zone-13', 570, 505),
  ('uh-1-huey', 'zone-13', 690, 505),
  ('may-bay-a-37b', 'zone-13', 810, 505),
  ('phao-155mm', 'zone-13', 910, 505),
  ('blu-82', 'zone-13', 390, 550),
  ('chuong-cop-con-dao', 'zone-12', 125, 260),
  ('may-chem', 'zone-12', 125, 420),
  ('huy-hieu-sos', 'zone-10', 450, 260),
  ('huy-hieu-beiheren', 'zone-10', 620, 260),
  ('bom-cbu-55', 'zone-10', 790, 260),
  ('thu-phan-khac-hy', 'zone-10', 400, 230),
  ('thu-xuan-thanh', 'zone-10', 400, 350),
  ('chu-de-the-gioi-ung-ho', 'zone-10', 790, 350),
  ('chu-de-toi-ac-chien-tranh', 'zone-6', 450, 400),
  ('chu-de-hau-qua-da-cam', 'zone-7', 800, 110),
  ('chu-de-nhung-su-that-lich-su', 'zone-1', 800, 110),
  ('chu-de-goro-nakamura', 'zone-4', 420, 230),
  ('chu-de-hoi-niem', 'zone-2', 800, 400),
  ('chu-de-ishikawa-bunyo', 'zone-3', 420, 400),
  ('chu-de-che-do-lao-tu', 'zone-12', 125, 340),
  ('chu-de-khat-vong-hoa-binh', 'zone-5', 800, 245),
  ('chu-de-dien-bien-phu-cauchetier', 'zone-1', 700, 110),
  ('chu-de-mien-bac-1965-felix-greene', 'zone-1', 900, 110)
) AS positions(slug, zone_id, map_x, map_y)
WHERE artifacts.slug = positions.slug
  AND (
    artifacts.map_x IS NULL
    OR artifacts.map_y IS NULL
    OR artifacts.zone_id IN ('sanh', 'phong-1', 'phong-2', 'phong-3', 'phong-4', 'phong-5', 'hanh-lang')
  );

DELETE FROM museum_zones
WHERE id IN ('sanh', 'phong-1', 'phong-2', 'phong-3', 'phong-4', 'phong-5', 'hanh-lang');
