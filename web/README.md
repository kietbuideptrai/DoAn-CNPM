# Web

Website React + Vite + TypeScript. URL `/artifacts/<slug>` do React Router xử lý;
`vercel.json` rewrite mọi đường dẫn về `index.html` để mở trực tiếp hoặc tải lại
không bị 404.

## Cài đặt

```bash
npm install
cp .env.example .env.local
npm run dev
```

Mặc định mở `http://localhost:5173`. Khi chạy dev, terminal in thêm mã QR của
địa chỉ Network (ví dụ `http://192.168.1.18:5173`) để quét mở web trên điện thoại
trong cùng Wi-Fi; đặt `VITE_DEV_QR=false` nếu không muốn in.

## Biến môi trường

| Biến | Mô tả | Ví dụ |
| --- | --- | --- |
| `VITE_API_URL` | Để trống khi chạy dev để Vite proxy `/api` sang backend; chỉ đặt URL tuyệt đối khi web và backend ở hai host khác nhau | `` (trống) hoặc `https://api.example.com` |
| `VITE_DEV_PROXY_TARGET` | Tùy chọn, đổi đích proxy `/api` của Vite (mặc định `http://localhost:3000`) | `http://192.168.1.61:3000` |
| `VITE_DEV_QR` | `false` để không in mã QR địa chỉ Network khi `npm run dev` | `false` |
| `VITE_PUBLIC_URL` | Base URL dùng tạo link/QR hiện vật; nếu để `localhost` mà web đang mở bằng IP LAN thì QR tự dùng IP LAN | Local: `http://localhost:5173`; triển khai: domain HTTPS công khai |
| `VITE_DEMO_MODE` | `false` để dùng API/database thật; `true` chỉ để demo offline | `false` |

Không thêm dấu `/` ở cuối URL. Đổi biến trong `.env.local` thì khởi động lại Vite.

## Mở web từ máy khác trong LAN

`npm run dev` chạy với `host: true`, nên máy khác/điện thoại mở được
`http://<IP-LAN>:5173` (ví dụ `http://192.168.1.61:5173`). Request `/api` do Vite
proxy sang backend nên không phụ thuộc `localhost` của trình duyệt và không vướng
CORS. Điều kiện:

1. `VITE_API_URL` để **trống** trong `web/.env.local` (giá trị
   `http://localhost:3000` sẽ bị hiểu là `localhost` của chính điện thoại).
2. Backend đang chạy và lắng nghe trên cổng 3000; mở firewall cho cổng 5173.
3. Nếu backend ở máy khác, đặt `VITE_DEV_PROXY_TARGET` bằng IP LAN của máy đó,
   rồi khởi động lại `npm run dev`.

Backend khi `NODE_ENV` khác `production` chấp nhận Origin thuộc dải IP nội bộ
(`192.168.x.x`, `10.x.x.x`, `172.16-31.x.x`); khi triển khai thật vẫn phải khai
báo domain web trong `CORS_ORIGINS`.

Mã QR hiện vật (trang công khai và trang quản trị) tự dùng origin đang mở khi
`VITE_PUBLIC_URL` còn trỏ `localhost`, nên mở web bằng IP LAN là QR chứa luôn IP
LAN đó. QR dùng IP LAN chỉ quét được khi điện thoại cùng Wi-Fi; muốn in hoặc phát
cho khách thì đặt `VITE_PUBLIC_URL` bằng domain HTTPS công khai.

## Kiểm thử và build

```bash
npm test          # chạy toàn bộ test
npm run build     # build vào dist/
```

## Triển khai Vercel

1. Import repository, đặt **Root Directory** là `web`.
2. Framework preset **Vite**; build `npm run build`, output `dist`.
3. Thêm `VITE_API_URL` (URL HTTPS tuyệt đối của backend, vì trên Vercel không có
   Vite proxy), `VITE_PUBLIC_URL`, `VITE_DEMO_MODE=false`.
4. Mở thử một URL `/artifacts/<slug>` để xác nhận rewrite hoạt động.
5. Đặt `VITE_PUBLIC_URL` bằng domain HTTPS của web đã deploy. QR hiện vật luôn
   mở URL web `/artifacts/<slug>?lang=<language>` trên trình duyệt điện thoại;
   không dùng URL localhost cho khách tham quan.
