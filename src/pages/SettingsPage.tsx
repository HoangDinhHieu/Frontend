import { useEffect, useRef, useState } from "react";
import { Button, Card, Col, Form, Input, InputNumber, Modal, Row, Select, Space, Table, Typography, message } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { AISettings, Room, User } from "../types";
import { USE_MOCK, api } from "../services/api";

const { Text } = Typography;

export default function SettingsPage({ token, user }: { token: string; user: User }) {
  const [form] = Form.useForm<AISettings>();
  const [roomForm] = Form.useForm();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomId, setRoomId] = useState<number>(1);
  const [points, setPoints] = useState<number[][]>([]);
  const [snapVer, setSnapVer] = useState(0);
  const [roomModal, setRoomModal] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const loadRooms = () => {
    api.getRooms(token).then((list) => {
      setRooms(list);
      const current = list.find((r) => r.id === roomId) || list[0];
      if (current) {
        setRoomId(current.id);
        setPoints(current.roi_points || []);
      }
    });
  };

  useEffect(() => {
    api.getSettings(token).then((s) => form.setFieldsValue(s));
    loadRooms();
  }, [token]);

  useEffect(() => {
    const r = rooms.find((x) => x.id === roomId);
    if (r) setPoints(r.roi_points || []);
  }, [roomId]);

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!USE_MOCK && imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#9ca3af";
      ctx.font = "14px sans-serif";
      ctx.fillText("Khung ảnh camera mẫu (click chuột để chấm các đỉnh vùng ROI)", 20, 36);
    }

    if (points.length === 0) return;
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 2;
    ctx.fillStyle = "rgba(0, 229, 255, 0.2)";
    ctx.beginPath();
    points.forEach(([nx, ny], idx) => {
      const x = nx * canvas.width;
      const y = ny * canvas.height;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (points.length >= 3) {
      ctx.closePath();
      ctx.fill();
    }
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    points.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(nx * canvas.width, ny * canvas.height, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  useEffect(() => {
    redraw();
  }, [points, snapVer]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setPoints((prev) => [...prev, [Number(nx.toFixed(4)), Number(ny.toFixed(4))]]);
  };

  const saveSettings = async (vals: AISettings) => {
    await api.updateSettings(token, vals);
    message.success("Đã lưu ngưỡng AI");
  };

  const saveRoi = async () => {
    await api.updateRoomRoi(token, roomId, points);
    message.success(points.length >= 3 ? "Đã lưu vùng giám sát ROI" : "Đã xóa ROI (giám sát toàn khung hình)");
    loadRooms();
  };

  const handleAddRoom = async (vals: { name: string; camera_source: string }) => {
    await api.createRoom(token, vals.name, vals.camera_source);
    message.success("Đã thêm phòng học");
    setRoomModal(false);
    roomForm.resetFields();
    loadRooms();
  };

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row gutter={16}>
        <Col xs={24} lg={10}>
          <Card title="Cài đặt ngưỡng nhận diện AI (theo yêu cầu team)">
            <Form form={form} layout="vertical" onFinish={saveSettings}>
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="sleep_seconds" label="Ngủ gật (giây)">
                    <InputNumber min={1} max={60} step={0.5} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="away_seconds" label="Mất tập trung (giây)">
                    <InputNumber min={1} max={60} step={0.5} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="talk_seconds" label="Nói chuyện (giây)">
                    <InputNumber min={1} max={60} step={0.5} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="ear_closed" label="Ngưỡng mắt EAR">
                    <InputNumber min={0.05} max={0.35} step={0.01} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="yaw_away" label="Góc Yaw (°)">
                    <InputNumber min={10} max={70} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="pitch_away" label="Góc Pitch (°)">
                    <InputNumber min={10} max={70} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="roll_away" label="Góc Roll (°)">
                    <InputNumber min={10} max={70} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
              </Row>
              <Button type="primary" htmlType="submit" block>
                Lưu cấu hình ngưỡng
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card
            title="Vẽ vùng giám sát (ROI)"
            extra={
              <Select
                style={{ width: 160 }}
                value={roomId}
                onChange={setRoomId}
                options={rooms.map((r) => ({ value: r.id, label: r.name }))}
              />
            }
          >
            <Text type="secondary" style={{ display: "block", marginBottom: 8 }}>
              Click chuột để chấm các đỉnh đa giác bao quanh khu vực bàn học (bỏ qua bục giảng, cửa ra vào).
            </Text>
            {!USE_MOCK && (
              <img
                ref={imgRef}
                src={`/api/stream/snapshot?v=${snapVer}`}
                alt=""
                style={{ display: "none" }}
                onLoad={redraw}
                onError={redraw}
              />
            )}
            <canvas
              ref={canvasRef}
              width={640}
              height={360}
              onClick={handleCanvasClick}
              style={{ width: "100%", borderRadius: 6, cursor: "crosshair", border: "1px solid #d9d9d9" }}
            />
            <Space style={{ marginTop: 12 }}>
              <Button onClick={() => setSnapVer((v) => v + 1)}>Lấy ảnh camera</Button>
              <Button onClick={() => setPoints([])}>Xóa vẽ lại</Button>
              <Button type="primary" onClick={saveRoi}>
                Lưu ROI ({points.length} điểm)
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      {user.role === "admin" && (
        <Card
          title="Quản lý phòng học & Nguồn Camera (Admin)"
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setRoomModal(true)}>
              Thêm phòng
            </Button>
          }
        >
          <Table
            size="small"
            rowKey="id"
            dataSource={rooms}
            columns={[
              { title: "ID", dataIndex: "id", width: 60 },
              { title: "Tên phòng", dataIndex: "name" },
              { title: "Nguồn Camera (RTSP / Webcam)", dataIndex: "camera_source" },
              {
                title: "ROI",
                dataIndex: "roi_points",
                render: (pts: number[][]) => (pts?.length >= 3 ? `${pts.length} điểm` : "Toàn khung"),
              },
              {
                title: "Xóa",
                width: 70,
                render: (_, row) => (
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={async () => {
                      await api.deleteRoom(token, row.id);
                      loadRooms();
                    }}
                  />
                ),
              },
            ]}
          />
        </Card>
      )}

      <Modal open={roomModal} title="Thêm phòng học mới" onCancel={() => setRoomModal(false)} onOk={() => roomForm.submit()}>
        <Form form={roomForm} layout="vertical" onFinish={handleAddRoom}>
          <Form.Item name="name" label="Tên phòng" rules={[{ required: true }]}>
            <Input placeholder="Ví dụ: Phòng C302" />
          </Form.Item>
          <Form.Item name="camera_source" label="Nguồn Camera (RTSP URL hoặc 0)" rules={[{ required: true }]}>
            <Input placeholder="rtsp://... hoặc 0" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
