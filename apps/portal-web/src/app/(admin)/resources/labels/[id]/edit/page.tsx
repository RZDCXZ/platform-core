import { notFound } from "next/navigation";

import {
  getPartnerId,
  getResourceLabelById,
} from "@/app/(admin)/resources/labels/action";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title/page-title";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { EditResourceLabel } from "./edit-resource-label";
import { EditResourceLabelProvider } from "./use-edit-resource-label";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑标签 - Portal",
};

export default async function EditResourceLabelPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const rResourceLabel = await getResourceLabelById(params.id);

  if (!rResourceLabel.success || !rResourceLabel.data) {
    notFound();
  }

  const resourceLabel = rResourceLabel.data;
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getPartnerId(user.scope);
  const id = result?.id || "";
  return (
    <>
      <PageTitle
        breadCrumbItems={[
          {
            label: "资源管理",
            path: routes.apps.resource.index.path,
          },
          {
            label: "标签",
            path: routes.apps.resourceLabels.show.path(resourceLabel.id),
          },
          {
            label: resourceLabel.name,
            path: routes.apps.resourceLabels.show.path(resourceLabel.id),
          },
          {
            label: "编辑",
            active: true,
          },
        ]}
        title="编辑标签"
      />
      <div className="mt-5">
        <EditResourceLabelProvider id={id} resourceLabel={resourceLabel}>
          <EditResourceLabel />
        </EditResourceLabelProvider>
      </div>
    </>
  );
}
