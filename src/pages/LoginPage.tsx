import { useState } from "react";
import { Button, Card, Form, Input, Typography, message } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { AuthResponse } from "../types";
import { USE_MOCK, api } from "../services/api";

const { Title, Text } = Typography;

export default function LoginPage({ onSuccess }: { onSuccess: (auth: AuthResponse) => void }) {
  const [loading, setLoading] = useState(false);

  const onFinish = async (vals: { username: string; password: string }) => {
    setLoading(true);
    try {
      const auth = await api.login(vals.username, vals.password);
      onSuccess(auth);
      message.success(`Xin chào ${auth.user.full_name}`);
    } catch (e: unknown) {
      message.error(e instanceof Error ? e.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 16, background: "#f0f2f5" }}>
      <Card style={{ width: 400, boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={3} style={{ marginBottom: 4 }}>
            Classroom Monitor
          </Title>
          <Text type="secondary">Hệ thống giám sát hành vi & tập trung lớp học</Text>
        </div>

        <Form layout="vertical" onFinish={onFinish} initialValues={{ username: "teacher", password: "123" }}>
          <Form.Item name="username" label="Tên đăng nhập" rules={[{ required: true, message: "Nhập tên đăng nhập" }]}>
            <Input prefix={<UserOutlined />} placeholder="teacher hoặc admin" size="large" />
          </Form.Item>
          <Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: "Nhập mật khẩu" }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" size="large" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={loading}>
            Đăng nhập
          </Button>
        </Form>

        {USE_MOCK && (
          <Text type="secondary" style={{ display: "block", marginTop: 14, fontSize: 12, textAlign: "center" }}>
            Đang chạy chế độ Mock: nhập <b>teacher</b> (Giảng viên) hoặc <b>admin</b> (Quản trị) với mật khẩu bất kỳ.
          </Text>
        )}
      </Card>
    </div>
  );
}
