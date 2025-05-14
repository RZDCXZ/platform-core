import { PencilLine } from "@repo/ui/icons";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getResellerById } from "@/app/(admin)/stock/reseller/action";
import { PageTitle } from "@/components/page-title/page-title";
import { PermissionGuard } from "@/components/permission-guard";
import type { Reseller } from "@/features/reseller";
import { routes } from "@/lib/route";

import { ResellerDetail } from "./reseller-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "资源详情 - Portal",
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
    <>
      <PageTitle
        breadCrumbItems={[
          {
            label: "库存管理",
            path: routes.apps.stock.reseller.index.path,
          },
          {
            label: "经销商管理",
            active: true,
          },
          {
            label: reseller.id.slice(-6),
            active: true,
          },
        ]}
        title={
          <div className="flex items-center justify-start gap-2">
            <div>经销商: {reseller.name}</div>
            <PermissionGuard
              requiredPermissions={routes.apps.stock.reseller.edit.permissions}
            >
              <Link href={routes.apps.stock.reseller.edit.path(params.id)}>
                <PencilLine className="text-2xl text-[#1677FF]" />
              </Link>
            </PermissionGuard>
          </div>
        }
      />
      <div className="mt-5">
        <ResellerDetail reseller={reseller} />
      </div>
    </>
  );
}

export default ResellerDetailPage;
