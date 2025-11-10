import { Link, PenLine, Eye, Trash2 } from "lucide-react";

import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import type { Resource } from "@/features/resource/types";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";
import { cn } from "@/lib/utils";

import { deleteResourceById } from "./action";
import { useResource } from "./use-resource";

interface ResourceCardProps {
  resource: Resource;
  className?: string;
}

function ResourceCard({ resource, className }: ResourceCardProps) {
  const {
    showResourceDetail,
    handleCopyResourceLink,
    showResourceEdit,
  } = useResource();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (resourceToDelete: Resource) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除资源 <b>{resourceToDelete.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteResourceById(resourceToDelete.id);
          if (response.success) {
            toaster.success("资源删除成功");
          } else {
            toaster.error(response.message || "资源删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };
  return (
    <div
      className={cn(
        "h-41 w-41 bg-muted group relative flex-shrink-0 overflow-hidden rounded",
        className,
      )}
    >
      <FileThumbnail
        className="h-full w-full rounded"
        fileThumbnailClassName="w-full h-full object-cover"
        file={resource.url!}
        objectFit="cover"
      />

      {/* 悬停蒙板 */}
      <div className="absolute inset-0 flex flex-col gap-2 bg-black/70 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        {/* 资源名称标题 */}
        <div className="flex h-9 items-center text-white">
          <h3 className="truncate text-sm font-semibold" title={resource.name}>
            {resource.name}
          </h3>
        </div>

        {/* 操作按钮 */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            className="flex flex-col items-center justify-center gap-1 rounded text-xs text-white hover:!text-[#2962FF] hover:!no-underline"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleCopyResourceLink(resource.url!);
            }}
            variant="link"
          >
            <Link size={12} />
            复制链接
          </Button>

          <PermissionGuard
            requiredPermissions={routes.apps.resource.edit.permissions}
          >
            <Button
              className="flex flex-col items-center justify-center gap-1 rounded text-xs text-white hover:!text-[#2962FF] hover:!no-underline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                showResourceEdit(resource);
              }}
              variant="link"
            >
              <PenLine size={12} />
              编辑
            </Button>
          </PermissionGuard>

          <PermissionGuard
            requiredPermissions={routes.apps.resource.show.permissions}
          >
            <Button
              className="flex flex-col items-center justify-center gap-1 rounded text-xs text-white hover:!text-[#2962FF] hover:!no-underline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                showResourceDetail(resource);
              }}
              variant="link"
            >
              <Eye size={12} />
              查看详情
            </Button>
          </PermissionGuard>

          <PermissionGuard requiredPermissions={[permissions.resource.delete]}>
            <Button
              className="flex flex-col items-center justify-center gap-1 rounded text-xs text-white hover:!text-[#2962FF] hover:!no-underline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDelete(resource);
              }}
              variant="link"
            >
              <Trash2 size={12} />
              删除
            </Button>
          </PermissionGuard>
        </div>
      </div>
    </div>
  );
}

export { ResourceCard };
