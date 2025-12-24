import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";

import { SalesOrderNoSearch } from "./sales-order-no.search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

function OrderSearchPage() {
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "订单号检索",
            active: true,
          },
        ],
      }}
    >
      <SalesOrderNoSearch />
    </ContentContainer>
  );
}

export default OrderSearchPage;
