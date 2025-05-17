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
      title="SN 检索"
    >
      <div className="bg-base-100 flex h-full items-center justify-center rounded-[8px]">
        <div className="mt-[-25vh] w-full max-w-lg">
          <SnSearch />
        </div>
      </div>
    </PageContainer>
  );
}

export default SnSearchPage;
