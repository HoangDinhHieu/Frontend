import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Image,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
  notification,
} from "antd";
import { PlayCircleOutlined, StopOutlined, TeamOutlined, VideoCameraOutlined } from "@ant-design/icons";
import { BehaviorEvent, BehaviorType, Room, StudySession, User } from "../types";
import { USE_MOCK, api, subscribeEvents } from "../services/api";

const { Text } = Typography;

export const BEHAVIOR_META: Record<BehaviorType, { color: string; label: string }> = {
  sleeping: { color: "red", label: "NGỦ GẬT" },
  talking: { color: "orange", label: "NÓI CHUYỆN" },
  looking_away: { color: "gold", label: "MẤT TẬP TRUNG" },
};

const YOLO_CLASS_LABEL: Record<string, string> = {
  binh_thuong: "Bình thường",
  ghi_chep: "Ghi chép",
  guc_ban: "Gục bàn",
  quay_trai: "Quay trái",
  quay_phai: "Quay phải",
  noi_chuyen: "Nói chuyện",
};

export default function LiveViewPage({ token, user }: { token: string; user: User }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [sessionId, setSessionId] = useState<number | undefined>();
  const [events, setEvents] = useState<BehaviorEvent[]>([]);
  const [filterBehavior, setFilterBehavior] = useState<string>("all");
  const [wsConnected, setWsConnected] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [newModal, setNewModal] = useState(false);
  const [form] = Form.useForm();

  const currentSession = sessions.find((s) => s.id === sessionId);

  const loadBase = async () => {
    const [r, s] = await Promise.all([api.getRooms(token), api.getSessions(token)]);
    setRooms(r);
    setSessions(s);
    if (!sessionId && s.length > 0) {
      const active = s.find((x) => x.status === "active") || s[0];
      setSessionId(active.id);
    }
  };

  useEffect(() => {
    loadBase();
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    api.getEvents(token, sessionId).then(setEvents).catch(() => {});
    return subscribeEvents(sessionId, currentSession?.discussion_mode ?? false, setWsConnected, (ev) => {
      setEvents((prev) => [ev, ...prev].slice(0, 100));
      if (ev.event_type === "start") {
        const meta = BEHAVIOR_META[ev.behavior] || { label: ev.behavior };
        notification.warning({
          message: `Cảnh báo: ${meta.label}`,
          description: `Sinh viên #${ev.track_id} (${YOLO_CLASS_LABEL[ev.yolo_class] || ev.yolo_class})`,
          duration: 3,
        });
      }
    });
  }, [sessionId, currentSession?.discussion_mode]);

  const handleCreateSession = async (vals: { room_id: number; subject: string }) => {
    const created = await api.createSession(token, vals.room_id, vals.subject, user.full_name);
    message.success(`Đã bắt đầu buổi học: ${created.subject}`);
    setNewModal(false);
    form.resetFields();
    setSessionId(created.id);
    loadBase();
  };

  const handleEndSession = async () => {
    if (!currentSession) return;
    await api.endSession(token, currentSession.id);
    message.success("Đã kết thúc buổi học");
    loadBase();
  };

  const handleToggleDiscussion = async (checked: boolean) => {
    if (!currentSession) return;
    await api.toggleDiscussion(token, currentSession.id, checked);
    message.info(checked ? "Đã BẬT Thảo luận nhóm (tạm tắt luật nói chuyện riêng)" : "Đã TẮT Thảo luận nhóm");
    loadBase();
  };

  const filteredEvents =
    filterBehavior === "all" ? events : events.filter((e) => e.behavior === filterBehavior);

  const columns = [
    {
      title: "Giờ",
      dataIndex: "created_at",
      width: 78,
      render: (v: string) => new Date(v).toLocaleTimeString("vi-VN"),
    },
    {
      title: "ID",
      dataIndex: "track_id",
      width: 50,
      render: (id: number) => `#${id}`,
    },
    {
      title: "Hành vi",
      dataIndex: "behavior",
      render: (b: BehaviorType, row: BehaviorEvent) => {
        const meta = BEHAVIOR_META[b] || { color: "default", label: b };
        return (
          <Space direction="vertical" size={0}>
            <Space size={4}>
              <Tag color={meta.color}>{meta.label}</Tag>
              <Text type="secondary" style={{ fontSize: 11 }}>
                {row.event_type === "end" && row.duration ? `${row.duration.toFixed(1)}s` : "bắt đầu"}
              </Text>
            </Space>
            <Text type="secondary" style={{ fontSize: 11 }}>
              Lớp YOLO: {YOLO_CLASS_LABEL[row.yolo_class] || row.yolo_class}
            </Text>
          </Space>
        );
      },
    },
    {
      title: "Ảnh",
      dataIndex: "snapshot_path",
      width: 68,
      render: (url: string | null) =>
        url ? (
          <Button size="small" onClick={() => setPreviewUrl(url)}>
            Xem
          </Button>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Card size="small">
        <Space wrap style={{ width: "100%", justifyContent: "space-between" }}>
          <Space wrap>
            <Text strong>Buổi học:</Text>
            <Select
              style={{ width: 280 }}
              value={sessionId}
              onChange={setSessionId}
              options={sessions.map((s) => ({
                value: s.id,
                label: `#${s.id} · ${s.subject} (${s.status === "active" ? "Đang học" : "Đã kết thúc"})`,
              }))}
            />
            <Button type="primary" icon={<PlayCircleOutlined />} onClick={() => setNewModal(true)}>
              Bắt đầu buổi mới
            </Button>
            {currentSession?.status === "active" && (
              <Button danger icon={<StopOutlined />} onClick={handleEndSession}>
                Kết thúc buổi học
              </Button>
            )}
          </Space>

          {currentSession?.status === "active" && (
            <Space>
              <TeamOutlined />
              <Text>Thảo luận nhóm:</Text>
              <Switch
                checked={currentSession.discussion_mode}
                onChange={handleToggleDiscussion}
                checkedChildren="BẬT"
                unCheckedChildren="TẮT"
              />
            </Space>
          )}
        </Space>
      </Card>

      {currentSession?.discussion_mode && (
        <Alert
          type="info"
          showIcon
          message="Đang bật chế độ Thảo luận nhóm: hệ thống tạm tắt cảnh báo nói chuyện riêng (chỉ giữ ngủ gật và mất tập trung)."
        />
      )}

      <Row gutter={16}>
        <Col xs={24} lg={14}>
          <Card
            title={
              <Space>
                <VideoCameraOutlined />
                <span>Live View — {currentSession?.room_name || "Camera lớp học"}</span>
              </Space>
            }
          >
            {USE_MOCK ? (
              <div
                style={{
                  aspectRatio: "16/9",
                  background: "#111827",
                  borderRadius: 8,
                  color: "#e5e7eb",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 24,
                  textAlign: "center",
                  border: "2px dashed #374151",
                }}
              >
                <VideoCameraOutlined style={{ fontSize: 40, color: "#38bdf8", marginBottom: 12 }} />
                <Text style={{ color: "#f9fafb", fontSize: 16 }}>
                  Khung luồng Video trực tiếp (MJPEG / WebRTC)
                </Text>
                <Text style={{ color: "#9ca3af", marginTop: 6, maxWidth: 420 }}>
                  Đang chạy Mock Mode. Khi ghép Backend thật của Hải Phan (<code>VITE_USE_MOCK=false</code>), luồng
                  camera có bounding box và nhãn 5 lớp của Văn Hải sẽ hiển thị tại đây.
                </Text>
              </div>
            ) : streamError ? (
              <div style={{ padding: 48, textAlign: "center", background: "#111", color: "#ccc", borderRadius: 8 }}>
                Mất tín hiệu luồng video từ <code>/api/stream</code>.
              </div>
            ) : (
              <img
                src="/api/stream"
                alt="Live Stream"
                style={{ width: "100%", borderRadius: 8, background: "#000" }}
                onError={() => setStreamError(true)}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title={`Nhật ký cảnh báo (${filteredEvents.length})`}
            extra={
              <Space>
                <Select
                  size="small"
                  style={{ width: 125 }}
                  value={filterBehavior}
                  onChange={setFilterBehavior}
                  options={[
                    { value: "all", label: "Tất cả" },
                    { value: "sleeping", label: "Ngủ gật" },
                    { value: "talking", label: "Nói chuyện" },
                    { value: "looking_away", label: "Mất tập trung" },
                  ]}
                />
                <Badge status={wsConnected ? "success" : "error"} text={wsConnected ? "Real-time" : "Mất kết nối"} />
              </Space>
            }
          >
            <Table
              size="small"
              rowKey="id"
              dataSource={filteredEvents}
              columns={columns}
              pagination={{ pageSize: 7 }}
            />
          </Card>
        </Col>
      </Row>

      <Modal open={newModal} title="Bắt đầu buổi học mới" onCancel={() => setNewModal(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleCreateSession}>
          <Form.Item name="room_id" label="Phòng học" rules={[{ required: true }]} initialValue={rooms[0]?.id}>
            <Select options={rooms.map((r) => ({ value: r.id, label: r.name }))} />
          </Form.Item>
          <Form.Item name="subject" label="Tên môn học" rules={[{ required: true, message: "Nhập tên môn học" }]}>
            <Input placeholder="Ví dụ: Công nghệ phần mềm" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal open={!!previewUrl} footer={null} title="Ảnh minh chứng (đã làm mờ mặt)" onCancel={() => setPreviewUrl(null)}>
        {previewUrl && <Image src={previewUrl} width="100%" />}
      </Modal>
    </Space>
  );
}
