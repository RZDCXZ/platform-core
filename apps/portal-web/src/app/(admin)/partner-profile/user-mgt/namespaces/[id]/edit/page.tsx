import { toShortMongoId } from "@repo/ts-utils/string";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getNamespaceByIdOrNs } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getMyInfo } from "@/features/auth";
import type { Namespace } from "@/features/namespace";
import { routes } from "@/lib/route";

import { EditNamespace } from "./edit-namesapce";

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

  const myInfo = await getMyInfo();
  if (!myInfo) {
    return notFound();
  }

  return (
    <ContentContainer
      className="overflow-hidden"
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
            label: toShortMongoId(params.id),
            path: routes.apps.partnerProfile.namespace.show.path(params.id),
          },
          {
            label: "编辑",
            active: true,
          },
        ],
      }}
    >
      <EditNamespace namespace={namespace} />
    </ContentContainer>
  );
}

export default EditNamespacePage;
