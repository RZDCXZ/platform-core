import { PenLine } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerById } from "@/app/(admin)/partners/action";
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
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "合作伙伴管理",
            path: routes.apps.partner.index.path,
          },
          {
            label: "合作伙伴详情",
            active: true,
          },
        ],
        title: (
          <div className="flex items-center justify-start gap-3">
            <div>合作伙伴: {partner.loginNsKey}</div>
            <PermissionGuard
              requiredPermissions={routes.apps.partner.edit.permissions}
            >
              <Link href={routes.apps.partner.edit.path(params.id)}>
                <PenLine className="text-primary" size={20} />
              </Link>
            </PermissionGuard>
          </div>
        ),
      }}
    >
      <PartnerDetail partner={partner} />
    </ContentContainer>
  );
}

export default PartnerDetailPage;
