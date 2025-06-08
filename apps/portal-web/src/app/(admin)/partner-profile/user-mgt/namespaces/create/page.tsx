import { notFound } from "next/navigation";

import { getNamespaceByIdOrNs } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title/page-title";
import { routes } from "@/lib/route";

import { CreateNamespace } from "./create-namesapce";
import { CreateNamespaceProvider } from "./use-create-namespace";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "新建部门",
};

async function CreateNamespacePage(props: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const searchParams = await props.searchParams;
  if (!searchParams.parent) {
    return notFound();
  }
  const { data: myInfo } = await getLoginUserInfo();
  if (!myInfo) {
    return notFound();
  }
  const { data: scope } = await getNamespaceByIdOrNs(myInfo.scope);

  return (
    <div>
      <PageTitle
        breadCrumbItems={[
          {
            label: "我的企业",
            active: true,
          },
          {
            label: "用户管理",
            path: routes.apps.partnerProfile.user.view.path,
          },
          {
            label: "新建",
            active: true,
          },
        ]}
        title="创建部门"
      />
      <div className="mt-5">
        <CreateNamespaceProvider
          parent={searchParams.parent}
          roles={scope?.registerDefaultRoles || []}
        >
          <CreateNamespace />
        </CreateNamespaceProvider>
      </div>
    </div>
  );
}

export default CreateNamespacePage;
