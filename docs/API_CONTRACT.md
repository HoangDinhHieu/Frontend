# API Contract — Hệ thống Giám sát Lớp học AI
**Phạm vi:** Giao tiếp giữa Frontend (Hiếu) ↔ Backend (Hải Phan) ↔ AI Worker (Văn Hải)  
**Base URL:** `/api` (HTTP) · `/ws` (WebSocket)

---

## 1. Xác thực (`Auth`)
### `POST /api/auth/login`
- **Request:** `{ "username": "teacher", "password": "..." }`
- **Response `200`:**
```json
{
  "access_token": "jwt...",
  "token_type": "bearer",
  "user": { "id": 2, "username": "teacher", "full_name": "Nguyễn Văn A", "role": "teacher" }
}
```
*(Các API bên dưới trừ `/api/health` đều gửi header `Authorization: Bearer <token>`)*

---

## 2. Phòng học & Vùng ROI (`Rooms`)
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/rooms` | Danh sách phòng học (`id, name, camera_source, roi_points`) |
| `POST` | `/api/rooms` | Tạo phòng học (`{ name, camera_source }`) — *Admin* |
| `PUT` | `/api/rooms/{id}` | Cập nhật phòng / link RTSP |
| `DELETE` | `/api/rooms/{id}` | Xóa phòng — *Admin* |
| `PUT` | `/api/rooms/{id}/roi` | Lưu vùng ROI: `{ "points": [[0.1, 0.2], [0.9, 0.2], [0.9, 0.9], [0.1, 0.9]] }` |

---

## 3. Buổi học & Chế độ Thảo luận nhóm (`Sessions`)
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/sessions` | Danh sách buổi học (lọc `?status=active\|ended&subject=...&date=YYYY-MM-DD`) |
| `POST` | `/api/sessions` | Bắt đầu buổi học: `{ "room_id": 1, "subject": "CNPM" }` |
| `POST` | `/api/sessions/{id}/end` | Kết thúc buổi học, chốt `ended_at` và tổng kết Attention Score |
| `PATCH` | `/api/sessions/{id}/discussion` | **Bật/Tắt chế độ thảo luận nhóm:** `{ "discussion_mode": true }` → AI tạm tắt luật nói chuyện riêng |

**Object Session:**
```json
{
  "id": 10,
  "room_id": 1,
  "room_name": "Phòng A101",
  "subject": "Công nghệ phần mềm",
  "teacher_name": "Nguyễn Văn A",
  "started_at": "2026-12-24T07:30:00",
  "ended_at": null,
  "status": "active",
  "discussion_mode": false,
  "attention_score": 88.5
}
```

---

## 4. Sự kiện hành vi & Luồng trực tiếp (`Events & Stream`)
- `GET /api/stream` — Luồng video MJPEG (hoặc WebRTC) đã vẽ bounding box & nhãn 5 lớp (`binh_thuong`, `ghi_chep`, `guc_ban`, `quay_trai`, `quay_phai`, `noi_chuyen`).
- `GET /api/stream/snapshot` — Ảnh JPEG tĩnh hiện tại để vẽ vùng ROI.
- `GET /api/events?session_id=10&behavior=sleeping&limit=100` — Lấy lịch sử sự kiện.
- **WebSocket `WS /ws/events?session_id=10`** — Đẩy sự kiện real-time ngay khi AI phát hiện:
```json
{
  "id": 105,
  "session_id": 10,
  "track_id": 3,
  "behavior": "sleeping",
  "yolo_class": "guc_ban",
  "event_type": "start",
  "video_t": 124.5,
  "duration": null,
  "snapshot_path": "/media/2026-12-24/s10_t3_105.jpg",
  "created_at": "2026-12-24T07:32:04"
}
```
> **Quy ước `behavior`:** `sleeping` (ưu tiên 1), `talking` (ưu tiên 2), `looking_away` (ưu tiên 3).

---

## 5. Cấu hình ngưỡng AI (`Settings`)
- `GET /api/settings` & `PUT /api/settings`
```json
{
  "ear_closed": 0.20,
  "yaw_away": 30,
  "pitch_away": 30,
  "roll_away": 30,
  "sleep_seconds": 5,
  "away_seconds": 4,
  "talk_seconds": 4
}
```

---

## 6. Thống kê Dashboard & Xuất báo cáo (`Analytics & Reports`)
### `GET /api/sessions/{id}/analytics`
Tính theo công thức trọng số của team:  
`Attention Score = 100 × (1 − Σ(trọng số × giây vi phạm) / tổng giây quan sát)` *(ngủ gật `1.0`, nói chuyện `0.7`, mất tập trung `0.5`)*.
```json
{
  "session_id": 10,
  "attention_score": 86.4,
  "total_observed_seconds": 2700,
  "student_count_avg": 24,
  "timeline": [
    { "minute": 1, "score": 96.0, "sleeping_s": 0, "talking_s": 4, "looking_away_s": 6 },
    { "minute": 2, "score": 84.5, "sleeping_s": 12, "talking_s": 10, "looking_away_s": 8 }
  ],
  "behavior_breakdown": {
    "sleeping": { "count": 4, "total_seconds": 48 },
    "talking": { "count": 9, "total_seconds": 75 },
    "looking_away": { "count": 12, "total_seconds": 96 }
  }
}
```

### Xuất file báo cáo
- `GET /api/sessions/{id}/export?format=pdf` → Trả về file `.pdf` (`application/pdf`)
- `GET /api/sessions/{id}/export?format=xlsx` → Trả về file `.xlsx`
