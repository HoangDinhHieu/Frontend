import {
  AISettings,
  AuthResponse,
  BehaviorEvent,
  BehaviorType,
  Room,
  SessionAnalytics,
  StudySession,
  YoloClass,
} from "../types";
import {
  MOCK_BLURRED_SNAPSHOT,
  buildMockAnalytics,
  initialEvents,
  initialRooms,
  initialSessions,
  initialSettings,
} from "./mockData";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

// Bộ nhớ tạm cho Mock Mode
let mockRooms = structuredClone(initialRooms);
let mockSessions = structuredClone(initialSessions);
let mockEvents = structuredClone(initialEvents);
let mockSettings = structuredClone(initialSettings);
let nextId = 200;

async function http<T>(url: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Lỗi HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  async login(username: string, password: string): Promise<AuthResponse> {
    if (USE_MOCK) {
      if (!username || !password) throw new Error("Vui lòng nhập đầy đủ tài khoản và mật khẩu");
      const isAdmin = username.toLowerCase() === "admin";
      return {
        access_token: "mock-jwt-token",
        token_type: "bearer",
        user: {
          id: isAdmin ? 1 : 2,
          username,
          full_name: isAdmin ? "Quản trị viên" : "Giảng viên Hiếu",
          role: isAdmin ? "admin" : "teacher",
        },
      };
    }
    return http<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  async getRooms(token: string): Promise<Room[]> {
    if (USE_MOCK) return [...mockRooms];
    return http<Room[]>("/api/rooms", {}, token);
  },

  async createRoom(token: string, name: string, camera_source: string): Promise<Room> {
    if (USE_MOCK) {
      const r: Room = { id: ++nextId, name, camera_source, roi_points: [] };
      mockRooms = [...mockRooms, r];
      return r;
    }
    return http<Room>("/api/rooms", { method: "POST", body: JSON.stringify({ name, camera_source }) }, token);
  },

  async deleteRoom(token: string, id: number): Promise<void> {
    if (USE_MOCK) {
      mockRooms = mockRooms.filter((r) => r.id !== id);
      return;
    }
    await http(`/api/rooms/${id}`, { method: "DELETE" }, token);
  },

  async updateRoomRoi(token: string, roomId: number, points: number[][]): Promise<Room> {
    if (USE_MOCK) {
      mockRooms = mockRooms.map((r) => (r.id === roomId ? { ...r, roi_points: points } : r));
      return mockRooms.find((r) => r.id === roomId)!;
    }
    return http<Room>(`/api/rooms/${roomId}/roi`, { method: "PUT", body: JSON.stringify({ points }) }, token);
  },

  async getSessions(token: string): Promise<StudySession[]> {
    if (USE_MOCK) return [...mockSessions];
    return http<StudySession[]>("/api/sessions", {}, token);
  },

  async createSession(token: string, room_id: number, subject: string, teacher_name: string): Promise<StudySession> {
    if (USE_MOCK) {
      const room = mockRooms.find((r) => r.id === room_id);
      const s: StudySession = {
        id: ++nextId,
        room_id,
        room_name: room?.name || `Phòng #${room_id}`,
        subject,
        teacher_name,
        started_at: new Date().toISOString(),
        ended_at: null,
        status: "active",
        discussion_mode: false,
        attention_score: 100,
      };
      mockSessions = [s, ...mockSessions];
      return s;
    }
    return http<StudySession>(
      "/api/sessions",
      { method: "POST", body: JSON.stringify({ room_id, subject, teacher_name }) },
      token
    );
  },

  async endSession(token: string, id: number): Promise<StudySession> {
    if (USE_MOCK) {
      mockSessions = mockSessions.map((s) =>
        s.id === id ? { ...s, status: "ended", ended_at: new Date().toISOString() } : s
      );
      return mockSessions.find((s) => s.id === id)!;
    }
    return http<StudySession>(`/api/sessions/${id}/end`, { method: "POST" }, token);
  },

  async toggleDiscussion(token: string, id: number, discussion_mode: boolean): Promise<StudySession> {
    if (USE_MOCK) {
      mockSessions = mockSessions.map((s) => (s.id === id ? { ...s, discussion_mode } : s));
      return mockSessions.find((s) => s.id === id)!;
    }
    return http<StudySession>(
      `/api/sessions/${id}/discussion`,
      { method: "PATCH", body: JSON.stringify({ discussion_mode }) },
      token
    );
  },

  async getEvents(token: string, sessionId?: number): Promise<BehaviorEvent[]> {
    if (USE_MOCK) {
      return sessionId ? mockEvents.filter((e) => e.session_id === sessionId) : [...mockEvents];
    }
    const q = sessionId ? `?session_id=${sessionId}&limit=100` : "?limit=100";
    return http<BehaviorEvent[]>(`/api/events${q}`, {}, token);
  },

  async getSettings(token: string): Promise<AISettings> {
    if (USE_MOCK) return { ...mockSettings };
    return http<AISettings>("/api/settings", {}, token);
  },

  async updateSettings(token: string, data: AISettings): Promise<AISettings> {
    if (USE_MOCK) {
      mockSettings = { ...data };
      return { ...mockSettings };
    }
    return http<AISettings>("/api/settings", { method: "PUT", body: JSON.stringify(data) }, token);
  },

  async getSessionAnalytics(token: string, sessionId: number): Promise<SessionAnalytics> {
    if (USE_MOCK) return buildMockAnalytics(sessionId);
    return http<SessionAnalytics>(`/api/sessions/${sessionId}/analytics`, {}, token);
  },

  exportReportUrl(sessionId: number, format: "pdf" | "xlsx"): string {
    return `/api/sessions/${sessionId}/export?format=${format}`;
  },
};

/** Kết nối WebSocket real-time (hoặc giả lập đẩy sự kiện mỗi 8 giây khi ở Mock Mode). */
export function subscribeEvents(
  sessionId: number | undefined,
  discussionMode: boolean,
  onStatus: (connected: boolean) => void,
  onEvent: (ev: BehaviorEvent) => void
): () => void {
  if (USE_MOCK) {
    onStatus(true);
    const pool: Array<{ behavior: BehaviorType; yolo_class: YoloClass }> = [
      { behavior: "sleeping", yolo_class: "guc_ban" },
      { behavior: "looking_away", yolo_class: "quay_trai" },
      { behavior: "looking_away", yolo_class: "quay_phai" },
      ...(discussionMode ? [] : [{ behavior: "talking" as const, yolo_class: "noi_chuyen" as const }]),
    ];
    const timer = setInterval(() => {
      if (!sessionId) return;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const ev: BehaviorEvent = {
        id: ++nextId,
        session_id: sessionId,
        track_id: Math.floor(Math.random() * 12) + 1,
        behavior: pick.behavior,
        yolo_class: pick.yolo_class,
        event_type: "start",
        video_t: Math.floor(Math.random() * 600),
        duration: null,
        snapshot_path: MOCK_BLURRED_SNAPSHOT,
        created_at: new Date().toISOString(),
      };
      mockEvents = [ev, ...mockEvents];
      onEvent(ev);
    }, 9000);
    return () => clearInterval(timer);
  }

  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  const q = sessionId ? `?session_id=${sessionId}` : "";
  const ws = new WebSocket(`${proto}://${window.location.host}/ws/events${q}`);
  ws.onopen = () => onStatus(true);
  ws.onclose = () => onStatus(false);
  ws.onmessage = (e) => onEvent(JSON.parse(e.data));
  return () => ws.close();
}
