import { toShortMongoId } from "@repo/ts-utils/helpers";
import { notFound } from "next/navigation";

import { getNamespaceByIdOrNs } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title/page-title";
import type { Namespace } from "@/features/namespace";
import { routes } from "@/lib/route";

import { EditNamespace } from "./edit-namesapce";
import { EditNamespaceProvider } from "./use-edit-namespace";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑部门",
};

async function EditNamespacePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let namespace: Namespace | null = null;
  const rNamespace = await getNamespaceByIdOrNs(params.id);

  if (rNamespace.success && rNamespace.data) {
    namespace = rNamespace.data;
  } else {
    notFound();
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
            label: toShortMongoId(params.id),
            path: routes.apps.partnerProfile.namespace.show.path(params.id),
          },
          {
            label: "编辑",
            active: true,
          },
        ]}
        title="编辑部门"
      />
      <div className="mt-5">
        <EditNamespaceProvider
          namespace={namespace}
          roles={scope?.registerDefaultRoles || []}
        >
          <EditNamespace />
        </EditNamespaceProvider>
      </div>
    </div>
  );
}

export default EditNamespacePage;
