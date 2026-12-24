import { AISettings, BehaviorEvent, Room, SessionAnalytics, StudySession } from "../types";

// Ảnh SVG minh họa snapshot đã làm mờ vùng mặt (dùng khi chạy Mock Mode)
export const MOCK_BLURRED_SNAPSHOT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">
  <rect width="320" height="240" fill="#1f2937"/>
  <rect x="70" y="95" width="180" height="130" rx="20" fill="#374151"/>
  <circle cx="160" cy="75" r="42" fill="#9ca3af" opacity="0.6"/>
  <rect x="122" y="42" width="76" height="62" rx="14" fill="#6b7280" stroke="#ef4444" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="160" y="77" fill="#fff" font-size="12" font-family="sans-serif" text-anchor="middle">ĐÃ LÀM MỜ MẶT</text>
  <text x="160" y="218" fill="#d1d5db" font-size="11" font-family="sans-serif" text-anchor="middle">Ảnh minh chứng ẩn danh (Privacy-by-Design)</text>
</svg>`);

export const initialRooms: Room[] = [
  {
    id: 1,
    name: "Phòng A101",
    camera_source: "rtsp://192.168.1.50:554/stream1",
    roi_points: [
      [0.08, 0.18],
      [0.92, 0.18],
      [0.95, 0.94],
      [0.05, 0.94],
    ],
  },
  {
    id: 2,
    name: "Phòng B203",
    camera_source: "0",
    roi_points: [],
  },
];

export const initialSessions: StudySession[] = [
  {
    id: 10,
    room_id: 1,
    room_name: "Phòng A101",
    subject: "Công nghệ phần mềm",
    teacher_name: "Giảng viên Hiếu",
    started_at: "2026-12-24T07:30:00",
    ended_at: null,
    status: "active",
    discussion_mode: false,
    attention_score: 86.4,
  },
  {
    id: 9,
    room_id: 1,
    room_name: "Phòng A101",
    subject: "Trí tuệ nhân tạo",
    teacher_name: "Giảng viên Hiếu",
    started_at: "2026-12-23T13:30:00",
    ended_at: "2026-12-23T15:00:00",
    status: "ended",
    discussion_mode: false,
    attention_score: 82.1,
  },
  {
    id: 8,
    room_id: 2,
    room_name: "Phòng B203",
    subject: "Cơ sở dữ liệu",
    teacher_name: "Giảng viên Hiếu",
    started_at: "2026-12-22T09:15:00",
    ended_at: "2026-12-22T11:00:00",
    status: "ended",
    discussion_mode: true,
    attention_score: 91.5,
  },
];

export const initialEvents: BehaviorEvent[] = [
  {
    id: 104,
    session_id: 10,
    track_id: 4,
    behavior: "sleeping",
    yolo_class: "guc_ban",
    event_type: "start",
    video_t: 312.5,
    duration: null,
    snapshot_path: MOCK_BLURRED_SNAPSHOT,
    created_at: "2026-12-24T08:15:12",
  },
  {
    id: 103,
    session_id: 10,
    track_id: 2,
    behavior: "talking",
    yolo_class: "noi_chuyen",
    event_type: "end",
    video_t: 245.0,
    duration: 8.4,
    snapshot_path: MOCK_BLURRED_SNAPSHOT,
    created_at: "2026-12-24T08:10:05",
  },
  {
    id: 102,
    session_id: 10,
    track_id: 7,
    behavior: "looking_away",
    yolo_class: "quay_trai",
    event_type: "end",
    video_t: 120.2,
    duration: 6.2,
    snapshot_path: MOCK_BLURRED_SNAPSHOT,
    created_at: "2026-12-24T08:02:30",
  },
  {
    id: 101,
    session_id: 9,
    track_id: 5,
    behavior: "sleeping",
    yolo_class: "guc_ban",
    event_type: "end",
    video_t: 1840.0,
    duration: 18.0,
    snapshot_path: MOCK_BLURRED_SNAPSHOT,
    created_at: "2026-12-23T14:12:00",
  },
];

export const initialSettings: AISettings = {
  ear_closed: 0.2,
  yaw_away: 30,
  pitch_away: 30,
  roll_away: 30,
  sleep_seconds: 5,
  away_seconds: 4,
  talk_seconds: 4,
};

export function buildMockAnalytics(sessionId: number): SessionAnalytics {
  return {
    session_id: sessionId,
    attention_score: sessionId === 8 ? 91.5 : sessionId === 9 ? 82.1 : 86.4,
    total_observed_seconds: 2700,
    student_count_avg: 24,
    timeline: [
      { minute: 5, score: 96.2, sleeping_s: 0, talking_s: 4, looking_away_s: 8 },
      { minute: 10, score: 92.8, sleeping_s: 0, talking_s: 9, looking_away_s: 12 },
      { minute: 15, score: 87.0, sleeping_s: 12, talking_s: 14, looking_away_s: 15 },
      { minute: 20, score: 81.4, sleeping_s: 24, talking_s: 18, looking_away_s: 19 },
      { minute: 25, score: 78.5, sleeping_s: 32, talking_s: 20, looking_away_s: 22 },
      { minute: 30, score: 84.1, sleeping_s: 18, talking_s: 12, looking_away_s: 14 },
      { minute: 35, score: 88.6, sleeping_s: 10, talking_s: 8, looking_away_s: 11 },
      { minute: 40, score: 85.2, sleeping_s: 15, talking_s: 11, looking_away_s: 16 },
    ],
    behavior_breakdown: {
      sleeping: { count: 4, total_seconds: 111 },
      talking: { count: 9, total_seconds: 96 },
      looking_away: { count: 14, total_seconds: 117 },
    },
  };
}
