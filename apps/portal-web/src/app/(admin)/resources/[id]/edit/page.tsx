import { toShortMongoId } from "@repo/ts-utils/helpers";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  getResourceById,
  listAllResourceLabel,
} from "@/app/(admin)/resources/action";
import { PageTitle } from "@/components/page-title/page-title";
import type { Resource } from "@/features/resource";
import { routes } from "@/lib/routes";

import { EditResource } from "./edit-resource";
import { EditResourceProvider } from "./use-edit-resource";

export const metadata: Metadata = {
  title: "编辑资源",
};

const EditResourcePage = async ({ params }: { params: { id: string } }) => {
  let resource: Resource | null = null;
  const rResource = await getResourceById(params.id);

  if (rResource.success && rResource.data) {
    resource = rResource.data;
  } else {
    notFound();
  }
  const { data: result } = await getPartnerByCurrentUser();
  const { data: resultData } = await getPartnerByCurrentUser();
  if (!resultData || !result) {
    return notFound();
  }
  const { data: labels = [] } = await listAllResourceLabel({
    partnerId: resultData.id,
  });
  const id = result.id || "";
  return (
    <div>
      <PageTitle
        breadCrumbItems={[
          { label: "资源管理", path: routes.apps.resource.index.path },
          {
            label: toShortMongoId(params.id),
            path: routes.apps.resource.show.path(params.id),
          },
          { label: "编辑", active: true },
        ]}
        title="编辑资源"
      />
      <div className="mt-5">
        <EditResourceProvider id={id} labels={labels} resource={resource}>
          <EditResource />
        </EditResourceProvider>
      </div>
    </div>
  );
};

export default EditResourcePage;
