import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { listAllResourceLabel } from "@/app/(admin)/resources/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { CreateResource } from "./create-resource";
import { CreateResourceProvider } from "./use-create-resource";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "新建 - 资源管理",
};

async function CreateResourcePage(props: {
  searchParams: Promise<{ labelIds: string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const { data: result } = await getPartnerByCurrentUser();
  if (!result) {
    return notFound();
  }
  const { data: labels = [] } = await listAllResourceLabel({
    partnerId: result.id,
  });
  const labelIds = searchParams.labelIds
    ? Array.isArray(searchParams.labelIds)
      ? searchParams.labelIds
      : String(searchParams.labelIds).split(",")
    : [];
  const id = result.id || "";
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "资源管理",
          path: routes.apps.resource.index.path,
        },
        {
          label: "所有资源",
          active: true,
        },
        {
          label: "新建资源",
          active: true,
        },
      ]}
      title="新建资源"
      contentClassName="bg-transparent"
    >
      <CreateResourceProvider
        id={id}
        labels={labels}
        initialLabelIds={labelIds}
      >
        <CreateResource />
      </CreateResourceProvider>
    </PageContainer>
  );
}

export default CreateResourcePage;
