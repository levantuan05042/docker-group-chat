# 🪷 Chùa Vừa Làm Vừa Tu 3D • Làm Việc Chánh Niệm

Ứng dụng web không gian Chùa Online 3D tương tác thời gian thực (Three.js + Socket.IO + Express), cho phép nhiều người cùng tham gia thiền định, trò chuyện bong bóng 3D, gõ mõ, thỉnh chuông, thắp hương, xin xăm, phóng sinh, thưởng trà và chơi Cờ Tướng.

---

## 🛠️ Công Nghệ Sử Dụng

- **Frontend:** Vite, Three.js (`r170`), `socket.io-client`, Web Audio API (âm thanh mõ, chuông, nhạc thiền tổng hợp).
- **Backend:** Node.js (`>= 20`), Express, Socket.IO.
- **Đóng gói / Triển khai:** Docker (multi-stage build), Docker Compose, Render.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Local

### Cách 1: Chạy trực tiếp bằng Node.js

1. Cài đặt thư viện và build frontend (`client/dist`):
   ```bash
   npm run build
   ```
2. Khởi động máy chủ:
   ```bash
   npm start
   ```
3. Mở trình duyệt tại: `http://localhost:10000` (hoặc đổi cổng qua biến môi trường `PORT`).

#### Chạy chế độ phát triển (Dev mode)
Mở 2 terminal:
- Terminal 1 (Backend):
  ```bash
  npm start
  ```
- Terminal 2 (Frontend Vite HMR, tự proxy `/socket.io` tới cổng `10000` hoặc `PORT`):
  ```bash
  npm run dev
  ```
Truy cập `http://localhost:5173`.

---

### Cách 2: Chạy bằng Docker / Docker Compose

1. Đảm bảo Docker Desktop đang chạy.
2. Build và khởi chạy container:
   ```bash
   docker compose up --build -d
   ```
3. Truy cập: `http://localhost:10000`
4. Dừng container:
   ```bash
   docker compose down
   ```

---

## ☁️ Triển Khai Lên Render

Repository đã có sẵn `Dockerfile` và `render.yaml`:
- **Runtime:** Docker
- **Port mặc định:** `10000` (Render tự truyền biến `PORT`, server tự động lắng nghe `process.env.PORT || 10000`)
- **Env:** `NODE_ENV=production`
