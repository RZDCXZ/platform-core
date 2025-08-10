import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { DeviceGiftCardSearch } from "./device-gift-card-search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "设备礼品卡检索 - Portal",
};

function SnSearchPage() {
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "信息检索",
          path: routes.apps.snLookup.index.path,
        },
        {
          label: "设备礼品卡检索",
          active: true,
        },
      ]}
      className="h-full"
    >
      <DeviceGiftCardSearch />
    </PageContainer>
  );
}

export default SnSearchPage;
