# PLC Helper

Web app (PWA) hỗ trợ lập trình PLC theo từng dự án:
- **Khảo sát**: nhập yêu cầu khách hàng → AI (hoặc bộ mẫu offline) sinh danh sách câu hỏi khảo sát.
- **Tra cứu**: kho thiết bị, quét QR, sơ đồ đấu nối, hình ảnh thiết bị.
- **Sinh code**: bảng I/O + truyền thông PLC–Robot / PLC–PC + nguyên lý → ladder và mã lệnh theo hãng.
- **Mô phỏng**: chạy đúng ladder vừa sinh (HMI ảo, I/O, Timer, Counter, 2D).

Dữ liệu lưu trong trình duyệt (localStorage), không cần server.

## Chạy thử
```bash
npm install
npm run dev
```
## Build
```bash
npm run build      # kết quả trong dist/
```

## Đưa lên GitHub và deploy
1. Tạo repo mới trên GitHub, đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Mỗi lần push, workflow `.github/workflows/deploy.yml` tự build và deploy. Link: `https://<user>.github.io/<repo>/`.
4. Trên iPhone/iPad: mở link bằng Safari → Chia sẻ → **Thêm vào Màn hình chính** để dùng như app.

## Tính năng AI
Vào tab Khảo sát → Cài đặt AI, nhập API key Anthropic của bạn (và model nếu muốn). Key chỉ lưu trên máy và gửi thẳng tới api.anthropic.com. Không nhập key vẫn dùng được "Sinh mẫu (offline)". Không đưa key vào mã nguồn hay commit lên GitHub.

## Cấu trúc
- `index.html`, `src/main.js`, `src/style.css`: vỏ ứng dụng, nạp jsQR (quét QR).
- `public/app.js`: toàn bộ logic ứng dụng.
- `public/sw.js`, `public/manifest.webmanifest`, `public/icons/`: PWA (dùng offline, cài lên màn hình chính).
