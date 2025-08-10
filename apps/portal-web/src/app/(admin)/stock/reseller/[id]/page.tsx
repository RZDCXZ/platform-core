import { PenLine } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getResellerById } from "@/app/(admin)/stock/reseller/action";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import type { Reseller } from "@/features/reseller";
import { routes } from "@/lib/route";

import { ResellerDetail } from "./reseller-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "库存管理 - Portal",
};

async function ResellerDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let reseller: Reseller | null = null;
  const rReseller = await getResellerById(params.id);

  if (rReseller.success && rReseller.data) {
    reseller = rReseller.data;
  } else {
    notFound();
  }

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "库存管理",
          path: routes.apps.stock.index.path,
        },
        {
          label: "经销商管理",
          path: routes.apps.stock.reseller.index.path,
        },
        {
          label: reseller.id.slice(-6),
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-3">
          <div>经销商: {reseller.name}</div>
          <PermissionGuard
            requiredPermissions={routes.apps.stock.reseller.edit.permissions}
          >
            <Link href={routes.apps.stock.reseller.edit.path(params.id)}>
              <PenLine
                size={20}
                className="text-primary text-2xl"
                data-cy="ad-edit-button"
              />
            </Link>
          </PermissionGuard>
        </div>
      }
      contentClassName="bg-transparent"
    >
      <ResellerDetail reseller={reseller} />
    </PageContainer>
  );
}

export default ResellerDetailPage;
