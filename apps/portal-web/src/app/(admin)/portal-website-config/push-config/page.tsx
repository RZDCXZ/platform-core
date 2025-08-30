import { PenLine } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

import { getPushProjectAction } from "@/app/(admin)/portal-website-config/action";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import { Card, CardContent } from "@/components/ui/card";
import { routes } from "@/lib/route";

export const metadata: Metadata = {
  title: "消息所属项目 - Portal 设置",
};

async function PortalPushConfigPage() {
  const { data: project } = await getPushProjectAction();

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "Portal 设置",
          path: routes.apps.portalWebsiteConfig.index.path,
        },
        {
          label: "消息所属项目",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-2">
          <div>消息所属项目</div>
          <PermissionGuard
            requiredPermissions={
              routes.apps.portalWebsiteConfig.push.edit.permissions
            }
          >
            <Link href={routes.apps.portalWebsiteConfig.push.edit.path}>
              <PenLine
                className="text-primary cursor-pointer"
                size={20}
                data-cy="menu-edit-button"
              />
            </Link>
          </PermissionGuard>
        </div>
      }
    >
      <Card className="w-[360px] rounded border-[0.5px] p-5">
        <CardContent className="flex flex-col gap-5 p-0">
          <Description>
            <DescriptionContent>
              <DescriptionItem label="消息所属项目">
                {project?.name || "未设置"}
              </DescriptionItem>
            </DescriptionContent>
          </Description>
        </CardContent>
      </Card>
    </PageContainer>
  );
}

export default PortalPushConfigPage;
