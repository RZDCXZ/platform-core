import { PencilLineIcon } from "@repo/ui/icons";
import Image from "next/image";
import Link from "next/link";

import { getAd } from "@/app/(admin)/portal-website-config/action";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "广告图片 - Portal 设置",
};

async function PortalAdPage() {
  const ads = await getAd();

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "Portal 设置",
          path: routes.apps.portalWebsiteConfig.index.path,
        },
        {
          label: "广告图片",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-2">
          <div>广告图片</div>
          <PermissionGuard
            requiredPermissions={
              routes.apps.portalWebsiteConfig.ad.edit.permissions
            }
          >
            <Link href={routes.apps.portalWebsiteConfig.ad.edit.path}>
              <PencilLineIcon
                className="text-2xl text-[#1677FF]"
                data-cy="ad-edit-button"
              />
            </Link>
          </PermissionGuard>
        </div>
      }
    >
      {ads.data?.images.map((image, index) => (
        <Image
          alt="portal-ad"
          className="h-[200px] object-cover"
          data-cy="ad-image"
          height={200}
          key={`${index + 1}`}
          src={image}
          width={640}
        />
      ))}
    </PageContainer>
  );
}

export default PortalAdPage;
