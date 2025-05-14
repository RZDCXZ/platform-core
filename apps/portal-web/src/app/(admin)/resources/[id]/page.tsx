import { PencilLine } from "@repo/ui/icons";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getResourceById } from "@/app/(admin)/resources/action";
import { PageTitle } from "@/components/page-title/page-title";
import { PermissionGuard } from "@/components/permission-guard";
import type { Resource } from "@/features/resource";
import { routes } from "@/lib/route";

import { ResourceDetail } from "./resource-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "资源详情 - Portal",
};

async function ResourceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let resource: Resource | null = null;
  const rResource = await getResourceById(params.id);

  if (rResource.success && rResource.data) {
    resource = rResource.data;
  } else {
    notFound();
  }

  return (
    <>
      <PageTitle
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
            label: resource.id.slice(-6),
            active: true,
          },
        ]}
        title={
          <div className="flex items-center justify-start gap-2">
            <div>资源: {resource.name}</div>
            <PermissionGuard
              requiredPermissions={routes.apps.resource.edit.permissions}
            >
              <Link href={routes.apps.resource.edit.path(params.id)}>
                <PencilLine className="text-2xl text-[#1677FF]" />
              </Link>
            </PermissionGuard>
          </div>
        }
      />
      <div className="mt-5">
        <ResourceDetail resource={resource} />
      </div>
    </>
  );
}

export default ResourceDetailPage;
