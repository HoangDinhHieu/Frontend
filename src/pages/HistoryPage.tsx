import { useEffect, useState } from "react";
import { Button, Card, DatePicker, Image, Input, Modal, Select, Space, Table, Tag, message } from "antd";
import { FileExcelOutlined, FilePdfOutlined, SearchOutlined } from "@ant-design/icons";
import { BehaviorEvent, BehaviorType, StudySession } from "../types";
import { USE_MOCK, api } from "../services/api";
import { BEHAVIOR_META } from "./LiveViewPage";

export default function HistoryPage({ token }: { token: string }) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [keyword, setKeyword] = useState("");
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<StudySession | null>(null);
  const [events, setEvents] = useState<BehaviorEvent[]>([]);
  const [behaviorFilter, setBehaviorFilter] = useState<string>("all");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    api.getSessions(token).then(setSessions);
  }, [token]);

  const openEvents = async (s: StudySession) => {
    setSelectedSession(s);
    const list = await api.getEvents(token, s.id);
    setEvents(list);
  };

  const exportFile = (sid: number, fmt: "pdf" | "xlsx") => {
    if (USE_MOCK) {
      message.info(`Mock Mode: tải báo cáo .${fmt} cho buổi #${sid}`);
      return;
    }
    window.open(api.exportReportUrl(sid, fmt), "_blank");
  };

  const filteredSessions = sessions.filter((s) => {
    const matchName = !keyword || s.subject.toLowerCase().includes(keyword.toLowerCase());
    const matchDate = !dateFilter || s.started_at.startsWith(dateFilter);
    return matchName && matchDate;
  });

  const filteredEvents =
    behaviorFilter === "all" ? events : events.filter((e) => e.behavior === behaviorFilter);

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Card size="small">
        <Space wrap>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Tìm theo tên môn học..."
            style={{ width: 240 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
          />
          <DatePicker
            placeholder="Lọc theo ngày"
            onChange={(_, dateStr) => setDateFilter(typeof dateStr === "string" && dateStr ? dateStr : null)}
          />
        </Space>
      </Card>

      <Card title="Lịch sử các buổi học">
        <Table
          rowKey="id"
          dataSource={filteredSessions}
          columns={[
            { title: "Mã", dataIndex: "id", width: 60, render: (id) => `#${id}` },
            { title: "Môn học", dataIndex: "subject" },
            { title: "Phòng", dataIndex: "room_name" },
            {
              title: "Bắt đầu",
              dataIndex: "started_at",
              render: (v: string) => new Date(v).toLocaleString("vi-VN"),
            },
            {
              title: "Attention Score",
              dataIndex: "attention_score",
              render: (v: number) => <Tag color={v >= 80 ? "green" : "orange"}>{v.toFixed(1)}%</Tag>,
            },
            {
              title: "Trạng thái",
              dataIndex: "status",
              render: (st: string) => (
                <Tag color={st === "active" ? "processing" : "default"}>{st === "active" ? "Đang học" : "Đã kết thúc"}</Tag>
              ),
            },
            {
              title: "Thao tác",
              render: (_, row) => (
                <Space>
                  <Button size="small" onClick={() => openEvents(row)}>
                    Chi tiết sự kiện
                  </Button>
                  <Button size="small" icon={<FilePdfOutlined />} onClick={() => exportFile(row.id, "pdf")}>
                    PDF
                  </Button>
                  <Button size="small" icon={<FileExcelOutlined />} onClick={() => exportFile(row.id, "xlsx")}>
                    Excel
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={!!selectedSession}
        width={760}
        footer={null}
        title={`Sự kiện buổi #${selectedSession?.id} — ${selectedSession?.subject}`}
        onCancel={() => setSelectedSession(null)}
      >
        <Space style={{ marginBottom: 12 }}>
          <span>Lọc hành vi:</span>
          <Select
            style={{ width: 160 }}
            value={behaviorFilter}
            onChange={setBehaviorFilter}
            options={[
              { value: "all", label: "Tất cả" },
              { value: "sleeping", label: "Ngủ gật" },
              { value: "talking", label: "Nói chuyện" },
              { value: "looking_away", label: "Mất tập trung" },
            ]}
          />
        </Space>
        <Table
          size="small"
          rowKey="id"
          dataSource={filteredEvents}
          columns={[
            { title: "Giờ", dataIndex: "created_at", render: (v: string) => new Date(v).toLocaleTimeString("vi-VN") },
            { title: "ID", dataIndex: "track_id", render: (id) => `#${id}` },
            {
              title: "Hành vi",
              dataIndex: "behavior",
              render: (b: BehaviorType) => <Tag color={BEHAVIOR_META[b]?.color}>{BEHAVIOR_META[b]?.label || b}</Tag>,
            },
            { title: "Thời lượng", dataIndex: "duration", render: (d: number | null) => (d ? `${d.toFixed(1)}s` : "—") },
            {
              title: "Ảnh",
              dataIndex: "snapshot_path",
              render: (url: string | null) =>
                url ? (
                  <Button size="small" onClick={() => setPreviewUrl(url)}>
                    Xem
                  </Button>
                ) : (
                  "—"
                ),
            },
          ]}
        />
      </Modal>

      <Modal open={!!previewUrl} footer={null} title="Ảnh minh chứng (đã làm mờ mặt)" onCancel={() => setPreviewUrl(null)}>
        {previewUrl && <Image src={previewUrl} width="100%" />}
      </Modal>
    </Space>
  );
}
