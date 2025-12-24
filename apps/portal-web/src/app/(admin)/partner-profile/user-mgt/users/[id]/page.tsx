import { PenLine } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getUserById } from "@/app/(admin)/partner-profile/user-mgt/action";
import { PermissionGuard } from "@/components/permission-guard";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { UserDetail } from "./user-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "用户详情 - Portal",
};

async function UserDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let user: User | null = null;
  const rUser = await getUserById(params.id);

  if (rUser.success && rUser.data) {
    user = rUser.data;
  } else {
    notFound();
  }

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "我的企业",
            path: routes.apps.partnerProfile.info.path,
          },
          {
            label: "用户管理",
            path: routes.apps.partnerProfile.user.view.path,
          },
          {
            label: "用户详情",
            active: true,
          },
        ],
        title: (
          <div className="flex items-center justify-start gap-2">
            <div>用户：{user.nickname}</div>{" "}
            <PermissionGuard
              requiredPermissions={
                routes.apps.partnerProfile.user.edit.permissions
              }
            >
              <Link href={routes.apps.partnerProfile.user.edit.path(params.id)}>
                <PenLine className="text-primary size-5" />
              </Link>
            </PermissionGuard>
          </div>
        ),
      }}
    >
      <UserDetail user={user} />
    </ContentContainer>
  );
}

export default UserDetailPage;
