import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";

import { SnSearch } from "./sn.search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

function SnSearchPage() {
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "SN 检索",
            active: true,
          },
        ],
      }}
    >
      <SnSearch />
    </ContentContainer>
  );
}

export default SnSearchPage;
