import { PageContainer } from "@/components/page-container";

import { SalesOrderNoSearch } from "./sales-order-no.search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

function OrderSearchPage() {
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "SN 检索",
          active: true,
        },
      ]}
      className="h-full"
      title="订单号检索"
    >
      <div className="bg-base-100 flex h-full items-center justify-center rounded-[8px]">
        <div className="mt-[-25vh] w-full max-w-lg">
          <SalesOrderNoSearch />
        </div>
      </div>
    </PageContainer>
  );
}

export default OrderSearchPage;
