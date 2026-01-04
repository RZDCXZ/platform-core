import { EditOutlined } from "@ant-design/icons";
import { Button, message } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { PermissionControl } from "src/components/permission-control";
import { getPortalMenu, PortalMenu, PortalMenuItem } from "src/features/portal-website-config";
import { routePermissions } from "src/features/role";

const PortalMenuPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [menu, setMenu] = useState<PortalMenu>();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalMenu();
      if (data) {
        setMenu(data);
      }
    } catch (error) {
      console.error("获取Portal菜单失败:", error);
      message.error("获取Portal菜单失败");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>加载中...</div>;
  }

  const renderMenuItem = (item: PortalMenuItem) => (
    <div style={{ marginBottom: 8 }}>
      <div>
        <span style={{ fontWeight: "bold" }}>{item.title}</span>
        <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 8, color: "#1890ff" }}>
          {item.url}
        </a>
      </div>
      {item.children && item.children.length > 0 && (
        <div style={{ marginLeft: 24, marginTop: 8 }}>
          {item.children.map((child) => (
            <div key={child.title}>{renderMenuItem(child)}</div> // 递归调用 renderMenuItem
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: 16,
          borderBottom: "1px solid #f0f0f0",
          paddingBottom: 8,
        }}
      >
        <div style={{ fontSize: 16, fontWeight: "600" }}>菜单</div>
        <PermissionControl requiredRoles={routePermissions["/portal/website-config/menu/edit"]}>
          <Button type="link" icon={<EditOutlined />} onClick={() => navigate("/portal/website-config/menu/edit")} />
        </PermissionControl>
      </div>
      {menu?.items && menu.items.length > 0 ? (
        menu.items.map((item, index) => <div key={index}>{renderMenuItem(item)}</div>)
      ) : (
        <div>暂无菜单数据</div>
      )}
    </div>
  );
};

export default PortalMenuPage;
