import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { getResourceLabelById } from "@/app/(admin)/resources/labels/action";
import { PageTitle } from "@/components/page-title/page-title";
import { routes } from "@/lib/route";

import { BulkCreateResource } from "./bulk-create-resource";
import { BulkCreateResourceProvider } from "./use-bulk-create-resource";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "批量新建资源 - Portal",
};

export default async function BulkCreateResourcePage(props: {
  params: Promise<{ labelId?: string }>;
}) {
  const params = await props.params;
  const { data: result } = await getPartnerByCurrentUser();
  if (!result) {
    return notFound();
  }
  const id = result.id || "";

  let label = undefined;
  if (params.labelId) {
    const rResourceLabel = await getResourceLabelById(params.labelId);
    if (!rResourceLabel.success || !rResourceLabel.data) {
      return notFound();
    }
    label = rResourceLabel.data;
  }
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "资源管理",
            path: routes.apps.resource.index.path,
          },
          label
            ? { label: "按标签分类" }
            : { label: "所有资源", path: routes.apps.resource.index.path },
          {
            label: "批量新建资源",
            active: true,
          },
        ]}
      />
      <div className="flex grow flex-col gap-y-6 overflow-hidden">
        <BulkCreateResourceProvider
          id={id}
          initialLabelId={label ? label.id : ""}
        >
          <BulkCreateResource />
        </BulkCreateResourceProvider>
      </div>
    </div>
  );
}
