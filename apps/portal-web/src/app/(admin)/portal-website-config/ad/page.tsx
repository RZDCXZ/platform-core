import { PenLine } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getAd } from "@/app/(admin)/portal-website-config/action";
import { PermissionGuard } from "@/components/permission-guard";
import { Card, CardContent } from "@/components/ui/card";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "广告图片 - Portal 设置",
};

async function PortalAdPage() {
  const ads = await getAd();

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "Portal 设置",
            path: routes.apps.portalWebsiteConfig.index.path,
          },
          {
            label: "广告图片",
            active: true,
          },
        ],
        title: (
          <div className="flex items-center justify-start gap-2">
            <div>广告图片</div>
            <PermissionGuard
              requiredPermissions={
                routes.apps.portalWebsiteConfig.ad.edit.permissions
              }
            >
              <Link href={routes.apps.portalWebsiteConfig.ad.edit.path}>
                <PenLine
                  className="text-primary cursor-pointer"
                  size={20}
                  data-cy="ad-edit-button"
                />
              </Link>
            </PermissionGuard>
          </div>
        ),
      }}
    >
      <Card className="w-[744px] rounded border-[0.5px] p-5">
        <CardContent className="flex flex-col gap-5 p-0">
          {ads.data?.images.map((image, index) => (
            <Image
              alt="portal-ad"
              className="h-[200px] rounded object-cover"
              data-cy="ad-image"
              height={220}
              key={`${index + 1}`}
              src={image}
              width={704}
            />
          ))}
        </CardContent>
      </Card>
    </ContentContainer>
  );
}

export default PortalAdPage;
