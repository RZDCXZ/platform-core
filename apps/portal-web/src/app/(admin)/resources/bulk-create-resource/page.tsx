import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { getResourceLabelById } from "@/app/(admin)/resources/labels/action";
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
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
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
        ],
      }}
    >
      <BulkCreateResourceProvider
          id={id}
          initialLabelId={label ? label.id : ""}
        >
          <BulkCreateResource />
        </BulkCreateResourceProvider>
    </ContentContainer>
  );
}
