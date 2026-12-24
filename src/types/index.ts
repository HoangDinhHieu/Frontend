export type Role = "admin" | "teacher";
export type BehaviorType = "sleeping" | "talking" | "looking_away";
export type YoloClass = "binh_thuong" | "ghi_chep" | "guc_ban" | "quay_trai" | "quay_phai" | "noi_chuyen";

export interface User {
  id: number;
  username: string;
  full_name: string;
  role: Role;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Room {
  id: number;
  name: string;
  camera_source: string;
  roi_points: number[][];
}

export interface StudySession {
  id: number;
  room_id: number;
  room_name: string;
  subject: string;
  teacher_name: string;
  started_at: string;
  ended_at: string | null;
  status: "active" | "ended";
  discussion_mode: boolean;
  attention_score: number;
}

export interface BehaviorEvent {
  id: number;
  session_id: number;
  track_id: number;
  behavior: BehaviorType;
  yolo_class: YoloClass;
  event_type: "start" | "end";
  video_t: number;
  duration: number | null;
  snapshot_path: string | null;
  created_at: string;
}

export interface AISettings {
  ear_closed: number;
  yaw_away: number;
  pitch_away: number;
  roll_away: number;
  sleep_seconds: number;
  away_seconds: number;
  talk_seconds: number;
}

export interface TimelinePoint {
  minute: number;
  score: number;
  sleeping_s: number;
  talking_s: number;
  looking_away_s: number;
}

export interface SessionAnalytics {
  session_id: number;
  attention_score: number;
  total_observed_seconds: number;
  student_count_avg: number;
  timeline: TimelinePoint[];
  behavior_breakdown: Record<BehaviorType, { count: number; total_seconds: number }>;
}
