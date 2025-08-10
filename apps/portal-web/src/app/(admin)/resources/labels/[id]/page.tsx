import { Search, PencilLine, Upload } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getResourceLabelById } from "@/app/(admin)/resources/labels/action";
import { PageTitle } from "@/components/page-title/page-title";
import { PermissionGuard } from "@/components/permission-guard";
import { TextTruncate } from "@/components/text-truncate";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { routes } from "@/lib/route";

import { ResourceLabelDetail } from "./resource-label-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "标签详情 - Portal",
};

export default async function ResourceLabelPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const rResourceLabel = await getResourceLabelById(params.id);

  if (!rResourceLabel.success || !rResourceLabel.data) {
    notFound();
  }

  const resourceLabel = rResourceLabel.data;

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
            path: routes.apps.resourceLabels.show.path(params.id),
          },
          {
            label: resourceLabel.name,
            active: true,
          },
        ]}
        title={
          <div className="flex items-center justify-start gap-4">
            <div className="flex items-center gap-2">
              标签: <TextTruncate maxLength={10} text={resourceLabel.name} />
            </div>
            <div className="flex items-center gap-2">
              <PermissionGuard
                requiredPermissions={
                  routes.apps.resourceLabels.edit.permissions
                }
              >
                <Link
                  href={routes.apps.resourceLabels.edit.path(params.id)}
                  className="flex items-center"
                >
                  <Tooltip>
                    <TooltipTrigger>
                      <PencilLine
                        className="text-primary cursor-pointer"
                        size={20}
                      />
                    </TooltipTrigger>
                    <TooltipContent>编辑</TooltipContent>
                  </Tooltip>
                </Link>
              </PermissionGuard>
              <PermissionGuard
                requiredPermissions={
                  routes.apps.resourceLabels.show.permissions
                }
              >
                <Link
                  href={`${routes.apps.resource.index.path}?labelIds=${resourceLabel.id}`}
                  className="flex items-center"
                >
                  <Tooltip>
                    <TooltipTrigger>
                      <Search
                        className="text-primary cursor-pointer"
                        size={20}
                      />
                    </TooltipTrigger>
                    <TooltipContent>查看</TooltipContent>
                  </Tooltip>
                </Link>
              </PermissionGuard>
              <PermissionGuard
                requiredPermissions={
                  routes.apps.resourceLabels.bulkCreateResource.permissions
                }
              >
                <Link
                  href={routes.apps.resourceLabels.bulkCreateResource.path(
                    params.id,
                  )}
                  className="flex items-center"
                >
                  <Tooltip>
                    <TooltipTrigger>
                      <Upload
                        className="text-primary cursor-pointer"
                        size={20}
                      />
                    </TooltipTrigger>
                    <TooltipContent>批量新建</TooltipContent>
                  </Tooltip>
                </Link>
              </PermissionGuard>
            </div>
          </div>
        }
      />
      <div className="mt-5">
        <ResourceLabelDetail resourceLabel={resourceLabel} />
      </div>
    </>
  );
}
