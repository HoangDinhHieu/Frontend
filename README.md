# Classroom Monitor — Frontend (Hiếu)

Giao diện web cho **Hệ thống giám sát hành vi & mức độ tập trung trong lớp học (tích hợp AI)**.

## Các màn hình đã hoàn thiện
1. **Đăng nhập (`/login`)**: Phân quyền Giảng viên (`teacher`) / Quản trị viên (`admin`).
2. **Giám sát trực tiếp (`/live`)**: Tạo & kết thúc buổi học, khung Live View, nhật ký cảnh báo real-time (WebSocket) kèm ảnh chụp đã làm mờ mặt, công tắc **Chế độ Thảo luận nhóm** (tắt luật nói chuyện riêng).
3. **Dashboard thống kê (`/dashboard`)**: Hiển thị **Attention Score** theo trọng số (`1.0` ngủ gật, `0.7` nói chuyện, `0.5` mất tập trung), biểu đồ đường theo thời gian, biểu đồ tròn tỷ lệ 3 hành vi, nút xuất báo cáo PDF/Excel.
4. **Lịch sử & Báo cáo (`/history`)**: Tìm kiếm/lọc buổi học theo môn & ngày, lọc sự kiện, xem lại ảnh minh chứng, xuất PDF/Excel.
5. **Cấu hình & ROI (`/settings`)**: Cài đặt ngưỡng AI (`EAR`, `Yaw`, `Pitch`, `Roll`, thời gian `5s / 4s / 4s`), vẽ vùng giám sát ROI bằng chuột, quản lý phòng học & camera (Admin).
<img width="1453" height="921" alt="image" src="https://github.com/user-attachments/assets/fe594abd-c720-4007-b25c-ab7e45846216" />

## Cách chạy trên máy
Yêu cầu đã cài **Node.js** (v18+).

```bash
npm install
npm run dev
```
Sau đó mở trình duyệt tại `http://localhost:5173`.

- Mặc định file `.env` đang bật `VITE_USE_MOCK=true` (dữ liệu giả lập để xem giao diện độc lập, nhập tài khoản `teacher` hoặc `admin` với mật khẩu bất kỳ).
- Khi ghép với Backend thật của **Hải Phan**, đổi `.env` thành `VITE_USE_MOCK=false` và kiểm tra `VITE_API_TARGET` trong `vite.config.ts`. Xem chi tiết cấu trúc API tại `docs/API_CONTRACT.md`.
