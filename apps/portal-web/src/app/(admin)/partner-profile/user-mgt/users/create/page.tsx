import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getNamespaceByIdOrNs } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { CreateUser } from "./create-user";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "创建用户",
};

async function CreateUserPage(props: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const searchParams = await props.searchParams;
  if (!searchParams.ns) {
    return notFound();
  }

  const myInfo = await getMyInfo();
  if (!myInfo) {
    return notFound();
  }
  const { data: scope } = await getNamespaceByIdOrNs(myInfo.scope);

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
            label: "创建用户",
            active: true,
          },
        ],
      }}
    >
      <CreateUser
        ns={searchParams.ns}
        roles={scope?.registerDefaultRoles || []}
      />
    </ContentContainer>
  );
}

export default CreateUserPage;
