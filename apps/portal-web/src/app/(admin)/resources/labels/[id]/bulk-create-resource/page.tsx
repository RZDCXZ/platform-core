import { notFound } from "next/navigation";

import {
  getPartnerId,
  getResourceLabelById,
} from "@/app/(admin)/resources/labels/action";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title/page-title";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { BulkCreateResource } from "./bulk-create-resource";
import { BulkCreateResourceProvider } from "./use-bulk-create-resource";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "批量新建资源 - Portal",
};

export default async function BulkCreateResourcePage(props: {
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
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "资源管理",
            path: routes.apps.resource.index.path,
          },
          {
            label: "标签",
            path: routes.apps.resourceLabels.show.path(params.id),
          },
          {
            label: "批量新建资源",
            active: true,
          },
        ]}
      />
      <div className="flex grow flex-col gap-y-6 overflow-hidden">
        <BulkCreateResourceProvider id={id} label={resourceLabel}>
          <BulkCreateResource />
        </BulkCreateResourceProvider>
      </div>
    </div>
  );
}
