import { EditOutlined } from "@ant-design/icons";
import { Button, message, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { PermissionControl } from "src/components/permission-control";
import { getPortalAppList, PortalApp } from "src/features/portal-website-config";
import { routePermissions } from "src/features/role";

const PortalAppsPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState<PortalApp[]>();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalAppList();
      if (data) {
        setApps(data);
      }
    } catch (error) {
      console.error("获取Portal应用列表失败:", error);
      message.error("获取Portal应用列表失败");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "APP 图标",
      dataIndex: "icon",
      key: "icon",
      render: (icon: string) => (
        <img src={icon} alt="app icon" style={{ width: 80, height: 80, objectFit: "contain" }} />
      ),
    },
    {
      title: "APP 名称",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "APP ID",
      dataIndex: "appId",
      key: "appId",
    },
    {
      title: "备注",
      dataIndex: "notes",
      key: "notes",
    },
    {
      title: "APP Run Params",
      dataIndex: "runParams",
      key: "runParams",
    },
    {
      title: "APP Permission ID",
      dataIndex: "appPermId",
      key: "appPermId",
    },
    {
      title: "是否上线",
      dataIndex: "showInList",
      key: "showInList",
      render: (status: boolean) => (status ? "是" : "否"),
    },
  ];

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
        <div style={{ fontSize: 16, fontWeight: "600" }}>APP 列表</div>
        <PermissionControl requiredRoles={routePermissions["/portal/website-config/apps/edit"]}>
          <Button type="link" icon={<EditOutlined />} onClick={() => navigate("/portal/website-config/apps/edit")} />
        </PermissionControl>
      </div>
      <Table loading={loading} columns={columns} dataSource={apps} rowKey="appId" size="small" pagination={false} />
    </div>
  );
};

export default PortalAppsPage;
