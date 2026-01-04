import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { routes } from "@/lib/route";

import { DeviceGiftCardSearch } from "./device-gift-card-search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "设备礼品卡检索 - Portal",
};

function SnSearchPage() {
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "信息检索",
            path: routes.apps.snLookup.index.path,
          },
          {
            label: "设备礼品卡检索",
            active: true,
          },
        ],
      }}
    >
      <DeviceGiftCardSearch />
    </ContentContainer>
  );
}

export default SnSearchPage;
