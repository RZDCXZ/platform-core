import { toShortMongoId } from "@repo/ts-utils/helpers";
import { notFound } from "next/navigation";

import {
  getNamespaceByIdOrNs,
  getUserById,
} from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { EditUser } from "./edit-user";
import { EditUserProvider } from "./use-edit-user";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑用户",
};

async function EditUserPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let user: User | null = null;
  const rUser = await getUserById(params.id);

  if (rUser.success && rUser.data) {
    user = rUser.data;
  } else {
    notFound();
  }

  const { data: myInfo } = await getLoginUserInfo();
  if (!myInfo) {
    return notFound();
  }
  const { data: scope } = await getNamespaceByIdOrNs(myInfo.scope);

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的企业",
          path: routes.apps.partnerProfile.info.path,
        },
        {
          label: "用户管理",
          path: routes.apps.partnerProfile.user.view.path,
        },
        {
          label: toShortMongoId(params.id),
          path: routes.apps.partnerProfile.user.show.path(params.id),
        },
        {
          label: "编辑",
          active: true,
        },
      ]}
    >
      <EditUserProvider roles={scope?.registerDefaultRoles || []} user={user}>
        <EditUser />
      </EditUserProvider>
    </PageContainer>
  );
}

export default EditUserPage;
