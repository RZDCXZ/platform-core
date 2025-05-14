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
    <>
      <PageTitle
        breadCrumbItems={[
          {
            label: "资源管理",
            path: routes.apps.resource.index.path,
          },
          {
            label: "标签",
            active: true,
          },
          {
            label: "批量新建资源",
            active: true,
          },
        ]}
        title="批量新建资源"
      />
      <div className="mt-5">
        <BulkCreateResourceProvider id={id} label={resourceLabel}>
          <BulkCreateResource />
        </BulkCreateResourceProvider>
      </div>
    </>
  );
}
