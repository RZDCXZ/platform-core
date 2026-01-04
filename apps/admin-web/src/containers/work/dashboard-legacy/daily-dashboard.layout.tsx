import { Flex } from "antd";
import { Outlet } from "react-router-dom";

import { Nav } from "src/components/nav";
import { getMenuItems } from "src/lib/react-sitemap";

export default function DailyDashboardLegacyLayout({ entities }) {
  const menuItems = getMenuItems(entities, "/work/dashboard-legacy/");

  return (
    <Flex vertical gap={24} style={{ paddingBottom: 24 }}>
      {menuItems && <Nav mode="horizontal" items={menuItems} style={{ border: "none" }} />}
      <Outlet />
    </Flex>
  );
}
