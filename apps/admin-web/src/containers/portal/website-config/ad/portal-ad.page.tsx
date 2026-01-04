import { EditOutlined } from "@ant-design/icons";
import { Button, message } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { PermissionControl } from "src/components/permission-control";
import { getPortalAd } from "src/features/portal-website-config";
import { routePermissions } from "src/features/role";

const PortalAdPage = () => {
  const navigate = useNavigate();
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalAd();
      setImages(data.images || []);
    } catch (error) {
      console.error("获取Portal广告图片失败:", error);
      message.error("获取Portal广告图片失败");
    }
  };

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
        <div style={{ fontSize: 16, fontWeight: "600" }}>广告图片</div>
        <PermissionControl requiredRoles={routePermissions["/portal/website-config/ad/edit"]}>
          <Button type="link" icon={<EditOutlined />} onClick={() => navigate("/portal/website-config/ad/edit")} />
        </PermissionControl>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {images.map((image, index) => (
          <img
            key={`banner-${index}`}
            src={image}
            alt={`banner-${index + 1}`}
            style={{
              width: "100%",
              maxWidth: 640,
              height: 200,
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default PortalAdPage;
