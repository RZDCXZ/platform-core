import { PencilLine } from "@repo/ui/icons";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getPartnerById } from "@/app/(admin)/partners/action";
import { PageTitle } from "@/components/page-title/page-title";
import { PermissionGuard } from "@/components/permission-guard";
import type { Partner } from "@/features/partner";
import { routes } from "@/lib/route";

import { PartnerDetail } from "./partner-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "合作伙伴详情 - Portal",
};

async function PartnerDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let partner: Partner | null = null;
  const rPartner = await getPartnerById(params.id);

  if (rPartner.success && rPartner.data) {
    partner = rPartner.data;
  } else {
    notFound();
  }

  return (
    <>
      <PageTitle
        breadCrumbItems={[
          {
            label: "合作伙伴管理",
            path: routes.apps.partner.index.path,
          },
          {
            label: "详情",
            active: true,
          },
        ]}
        title={
          <div className="flex items-center justify-start gap-2">
            <div>合作伙伴</div>
            <PermissionGuard
              requiredPermissions={routes.apps.partner.edit.permissions}
            >
              <Link href={routes.apps.partner.edit.path(params.id)}>
                <PencilLine
                  className="text-2xl text-[#1677FF]"
                  data-cy="column-edit-button"
                />
              </Link>
            </PermissionGuard>
          </div>
        }
      />
      <div className="mt-5">
        <PartnerDetail partner={partner} />
      </div>
    </>
  );
}

export default PartnerDetailPage;
