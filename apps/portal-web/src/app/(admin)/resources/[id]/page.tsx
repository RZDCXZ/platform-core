import { PenLine } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getResourceById } from "@/app/(admin)/resources/action";
import { PageContainer } from "@/components/page-container";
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
          label: resource.id.slice(-6),
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-3">
          <div>资源: {resource.name}</div>
          <PermissionGuard
            requiredPermissions={routes.apps.resource.edit.permissions}
          >
            <Link href={routes.apps.resource.edit.path(params.id)}>
              <PenLine
                size={20}
                className="text-primary text-2xl"
                data-cy="ad-edit-button"
              />
            </Link>
          </PermissionGuard>
        </div>
      }
      contentClassName="bg-transparent"
    >
      <ResourceDetail resource={resource} />
    </PageContainer>
  );
}

export default ResourceDetailPage;
