import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { AccountNoSearch } from "./account-no.search";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "账号检索 - Portal",
};

function AccountSearchPage() {
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "信息检索",
          path: routes.apps.snLookup.index.path,
        },
        {
          label: "账号检索",
          active: true,
        },
      ]}
      className="h-full"
    >
      <AccountNoSearch />
    </PageContainer>
  );
}

export default AccountSearchPage;
