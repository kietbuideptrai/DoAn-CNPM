-- Chỉ chạy trên database demo mới hoặc sau reset đã xác nhận.
UPDATE artifacts
SET is_published = TRUE, updated_at = NOW()
WHERE slug IN (
  'a-1-skyraider',
  'blu-82',
  'bom-cbu-55',
  'chuong-cop-con-dao',
  'chu-de-che-do-lao-tu',
  'chu-de-dien-bien-phu-cauchetier',
  'chu-de-goro-nakamura',
  'chu-de-hau-qua-da-cam',
  'chu-de-hoi-niem',
  'chu-de-ishikawa-bunyo',
  'chu-de-khat-vong-hoa-binh',
  'chu-de-mien-bac-1965-felix-greene',
  'chu-de-nhung-su-that-lich-su',
  'chu-de-the-gioi-ung-ho',
  'chu-de-toi-ac-chien-tranh',
  'f-5a',
  'huy-hieu-beiheren',
  'huy-hieu-sos',
  'm48-patton',
  'may-bay-a-37b',
  'may-chem',
  'phao-155mm',
  'thu-phan-khac-hy',
  'thu-xuan-thanh',
  'uh-1-huey'
);
