import { useEffect, useState } from "react";
import { Button, Card, Col, Empty, Row, Select, Space, Statistic, Typography, message } from "antd";
import { DownloadOutlined, FileExcelOutlined, FilePdfOutlined } from "@ant-design/icons";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SessionAnalytics, StudySession } from "../types";
import { USE_MOCK, api } from "../services/api";

const { Text } = Typography;
const PIE_COLORS = ["#ef4444", "#f97316", "#eab308"];

export default function DashboardPage({ token }: { token: string }) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [sessionId, setSessionId] = useState<number | undefined>();
  const [data, setData] = useState<SessionAnalytics | null>(null);

  useEffect(() => {
    api.getSessions(token).then((list) => {
      setSessions(list);
      if (list.length > 0) setSessionId(list[0].id);
    });
  }, [token]);

  useEffect(() => {
    if (!sessionId) return;
    api.getSessionAnalytics(token, sessionId).then(setData).catch(() => setData(null));
  }, [token, sessionId]);

  const handleExport = (format: "pdf" | "xlsx") => {
    if (!sessionId) return;
    if (USE_MOCK) {
      message.info(`Mock Mode: khi nối Backend thật sẽ tải file báo cáo .${format} từ ${api.exportReportUrl(sessionId, format)}`);
      return;
    }
    window.open(api.exportReportUrl(sessionId, format), "_blank");
  };

  const pieData = data
    ? [
        { name: "Ngủ gật (×1.0)", value: data.behavior_breakdown.sleeping.total_seconds },
        { name: "Nói chuyện (×0.7)", value: data.behavior_breakdown.talking.total_seconds },
        { name: "Mất tập trung (×0.5)", value: data.behavior_breakdown.looking_away.total_seconds },
      ]
    : [];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Card size="small">
        <Space wrap style={{ width: "100%", justifyContent: "space-between" }}>
          <Space>
            <Text strong>Chọn buổi học:</Text>
            <Select
              style={{ width: 300 }}
              value={sessionId}
              onChange={setSessionId}
              options={sessions.map((s) => ({
                value: s.id,
                label: `#${s.id} · ${s.subject} (${new Date(s.started_at).toLocaleDateString("vi-VN")})`,
              }))}
            />
          </Space>
          <Space>
            <Button icon={<FilePdfOutlined />} onClick={() => handleExport("pdf")} disabled={!data}>
              Xuất PDF
            </Button>
            <Button type="primary" icon={<FileExcelOutlined />} onClick={() => handleExport("xlsx")} disabled={!data}>
              Xuất Excel
            </Button>
          </Space>
        </Space>
      </Card>

      {!data ? (
        <Card>
          <Empty description="Chưa có dữ liệu thống kê cho buổi học này" />
        </Card>
      ) : (
        <>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Attention Score (có trọng số)"
                  value={data.attention_score}
                  suffix="/ 100%"
                  precision={1}
                  valueStyle={{ color: data.attention_score >= 80 ? "#16a34a" : "#ea580c" }}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Trọng số: Ngủ gật 1.0 · Nói chuyện 0.7 · Mất tập trung 0.5
                </Text>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic title="Sĩ số trung bình" value={data.student_count_avg} suffix="sinh viên" />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="Tổng thời gian quan sát"
                  value={Math.round(data.total_observed_seconds / 60)}
                  suffix="phút"
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} lg={14}>
              <Card title="Diễn biến mức độ tập trung theo thời gian">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data.timeline}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="minute" unit="p" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" name="Attention Score (%)" stroke="#1677ff" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            <Col xs={24} lg={10}>
              <Card title="Tỷ lệ thời gian các hành vi vi phạm (giây)">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={100} label>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Space>
  );
}
