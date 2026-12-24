import { useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Button, Layout, Menu, Space, Tag, Typography } from "antd";
import {
  BarChartOutlined,
  HistoryOutlined,
  LogoutOutlined,
  SettingOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import { AuthResponse } from "./types";
import { USE_MOCK } from "./services/api";
import LoginPage from "./pages/LoginPage";
import LiveViewPage from "./pages/LiveViewPage";
import DashboardPage from "./pages/DashboardPage";
import HistoryPage from "./pages/HistoryPage";
import SettingsPage from "./pages/SettingsPage";

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

export default function App() {
  const [auth, setAuth] = useState<AuthResponse | null>(() => {
    const raw = localStorage.getItem("clasrom_auth");
    return raw ? JSON.parse(raw) : null;
  });

  const navigate = useNavigate();
  const location = useLocation();

  if (!auth) {
    return (
      <LoginPage
        onSuccess={(a) => {
          localStorage.setItem("clasrom_auth", JSON.stringify(a));
          setAuth(a);
          navigate("/live");
        }}
      />
    );
  }

  const logout = () => {
    localStorage.removeItem("clasrom_auth");
    setAuth(null);
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider breakpoint="lg" collapsedWidth="0" theme="dark">
        <div style={{ padding: "16px 20px" }}>
          <Title level={5} style={{ color: "#fff", margin: 0 }}>
            Classroom Monitor
          </Title>
          <Text style={{ color: "#9ca3af", fontSize: 12 }}>AI Behavior Analytics</Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => navigate(key)}
          items={[
            { key: "/live", icon: <VideoCameraOutlined />, label: "Giám sát trực tiếp" },
            { key: "/dashboard", icon: <BarChartOutlined />, label: "Dashboard thống kê" },
            { key: "/history", icon: <HistoryOutlined />, label: "Lịch sử & Báo cáo" },
            { key: "/settings", icon: <SettingOutlined />, label: "Cấu hình & ROI" },
          ]}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Space>
            <Tag color={USE_MOCK ? "blue" : "green"}>{USE_MOCK ? "Chế độ Mock API" : "Kết nối Backend thật"}</Tag>
          </Space>
          <Space>
            <Text>
              {auth.user.full_name} ({auth.user.role === "admin" ? "Admin" : "Giảng viên"})
            </Text>
            <Button icon={<LogoutOutlined />} size="small" onClick={logout}>
              Đăng xuất
            </Button>
          </Space>
        </Header>

        <Content style={{ padding: 20 }}>
          <Routes>
            <Route path="/live" element={<LiveViewPage token={auth.access_token} user={auth.user} />} />
            <Route path="/dashboard" element={<DashboardPage token={auth.access_token} />} />
            <Route path="/history" element={<HistoryPage token={auth.access_token} />} />
            <Route path="/settings" element={<SettingsPage token={auth.access_token} user={auth.user} />} />
            <Route path="*" element={<Navigate to="/live" replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}
