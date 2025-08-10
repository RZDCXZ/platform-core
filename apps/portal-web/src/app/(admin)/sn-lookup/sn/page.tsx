import { PageContainer } from "@/components/page-container";

import { SnSearch } from "./sn.search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

function SnSearchPage() {
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "SN 检索",
          active: true,
        },
      ]}
      className="h-full"
    >
      <SnSearch />
    </PageContainer>
  );
}

export default SnSearchPage;
