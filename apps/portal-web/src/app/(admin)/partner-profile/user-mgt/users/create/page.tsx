import { notFound } from "next/navigation";

import { getNamespaceByIdOrNs } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { CreateUser } from "./create-user";
import { CreateUserProvider } from "./use-create-user";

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
          label: "创建用户",
          active: true,
        },
      ]}
    >
      <CreateUserProvider
        ns={searchParams.ns}
        roles={scope?.registerDefaultRoles || []}
      >
        <CreateUser />
      </CreateUserProvider>
    </PageContainer>
  );
}

export default CreateUserPage;
