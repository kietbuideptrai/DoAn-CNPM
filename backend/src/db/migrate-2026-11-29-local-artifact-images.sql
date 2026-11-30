-- Cập nhật ảnh cho 5 hiện vật từ bộ ảnh do người dùng cung cấp.
-- Ảnh được lưu cùng repo tại web/public/images/artifacts và mobile/assets/images/artifacts.
-- Đường dẫn tương đối để web dùng trực tiếp, mobile ánh xạ sang require() trong ArtifactImage.
-- An toàn chạy lại nhiều lần.

UPDATE artifacts
SET image_url = images.image_url,
    updated_at = NOW()
FROM (VALUES
  ('a-1-skyraider', '/images/artifacts/a-1-skyraider.jpg'),
  ('f-5a', '/images/artifacts/f-5a.jpg'),
  ('phao-155mm', '/images/artifacts/phao-155mm.jpg'),
  ('chuong-cop-con-dao', '/images/artifacts/chuong-cop-con-dao.jpg'),
  ('may-chem', '/images/artifacts/may-chem.jpg')
) AS images(slug, image_url)
WHERE artifacts.slug = images.slug;
