import { Card, Tabs } from "antd";
import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { AboutUsPage } from "./about-us-page";
import { ApplicationPage } from "./application-page";
import { GiztoyApplicationPage } from "./giztoy-application-page";
import { HomePage } from "./home-page";
import { ProductPage } from "./product-page";
import ShopPage from "./shop-page";
import { SupportPage } from "./support-page";

export default function WebsiteContentPage() {
  const navigateTo = useNavigate();

  const location = useLocation();
  const onChange = (key: string) => {
    navigateTo(`/official-op/website-content/${key}`);
  };

  const currentPath = location.pathname.split("/").pop();
  const defaultActiveKey = useMemo(() => {
    return currentPath || "home-page";
  }, [currentPath]);
  useEffect(() => {
    const path = location.pathname.split("/").pop();
    if (path !== defaultActiveKey) {
      navigateTo(`/official-op/website-content/${path}`);
    }
  }, [location.pathname, defaultActiveKey, navigateTo]);
  return (
    <div>
      <Tabs
        onChange={onChange}
        defaultActiveKey={defaultActiveKey}
        tabBarStyle={{ background: "#fff", padding: "12px 24px 0px 24px", borderRadius: "10px" }}
        items={[
          {
            label: "首页",
            key: "home-page",
            children: <HomePage />,
          },
          {
            label: "产品详情页",
            key: "product-page",
            children: <ProductPage />,
          },
          {
            label: "应用下载",
            key: "application-page",
            children: <ApplicationPage />,
          },
          {
            label: "关于我们",
            key: "aboutus-page",
            children: <AboutUsPage />,
          },
          {
            label: "支持中心",
            key: "support-page",
            children: (
              <Card styles={{ body: { padding: 0 } }}>
                <SupportPage />
              </Card>
            ),
          },
          {
            label: "shop链接",
            key: "shop-page",
            children: <ShopPage />,
          },
          {
            label: "Giztoy 应用下载",
            key: "giztoy-application-page",
            children: <GiztoyApplicationPage />,
          },
        ]}
      />
    </div>
  );
}
