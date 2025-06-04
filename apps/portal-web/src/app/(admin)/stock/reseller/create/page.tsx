import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { CreateReseller } from "./create-reseller";
import { CreateResellerProvider } from "./use-create-reseller";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "新建 - 经销商",
};

async function CreateResellerPage() {
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "库存管理",
          path: routes.apps.stock.reseller.index.path,
        },
        {
          label: "经销商管理",
          path: routes.apps.stock.reseller.index.path,
        },
        {
          label: "新建经销商",
          active: true,
        },
      ]}
      title="新建经销商"
    >
      <CreateResellerProvider bu={partner.loginNsKey}>
        <CreateReseller />
      </CreateResellerProvider>
    </PageContainer>
  );
}

export default CreateResellerPage;
