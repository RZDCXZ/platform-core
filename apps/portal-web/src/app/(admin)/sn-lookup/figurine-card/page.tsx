import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { routes } from "@/lib/route";

import { FigurineCardSearch } from "./figurine-card.search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "小塑像兑换卡检索 - Portal",
};

function OrderSearchPage() {
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "信息检索",
            path: routes.apps.snLookup.index.path,
          },
          {
            label: "小塑像兑换卡检索",
            active: true,
          },
        ],
      }}
    >
      <FigurineCardSearch />
    </ContentContainer>
  );
}

export default OrderSearchPage;
