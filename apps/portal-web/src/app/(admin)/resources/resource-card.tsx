import { Link, PenLine, Eye, Trash2 } from "lucide-react";
import { useMemo, useCallback } from "react";

import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import type { CustomButtonConfig } from "@/components/file-viewer/types/thumbnail";
import type { Resource } from "@/features/resource/types";
import { usePermission } from "@/hooks/use-permission";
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
  const { showResourceDetail, handleCopyResourceLink, showResourceEdit } =
    useResource();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: routes.apps.resource.edit.permissions,
  });
  const { hasPermission: canView } = usePermission({
    requiredPermissions: routes.apps.resource.show.permissions,
  });
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.resource.delete],
  });

  const handleDelete = useCallback(
    async (resourceToDelete: Resource) => {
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
    },
    [confirm, toaster],
  );

  const buttons = useMemo<CustomButtonConfig[]>(() => {
    const buttonList: CustomButtonConfig[] = [];
    // 复制链接按钮
    buttonList.push({
      key: "copy-link",
      icon: Link,
      title: "复制链接",
      label: "复制链接",
      className: "hover:text-[#2962FF]",
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        handleCopyResourceLink(resource.url!);
      },
    });
    // 编辑按钮
    if (canEdit) {
      buttonList.push({
        key: "edit",
        icon: PenLine,
        title: "编辑",
        label: "编辑",
        className: "hover:text-[#2962FF]",
        onClick: (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          showResourceEdit(resource);
        },
      });
    }
    // 查看详情按钮
    if (canView) {
      buttonList.push({
        key: "view-detail",
        icon: Eye,
        title: "查看",
        label: "查看",
        className: "hover:text-[#2962FF]",
        onClick: (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          showResourceDetail(resource);
        },
      });
    }
    // 删除按钮
    if (canDelete) {
      buttonList.push({
        key: "delete",
        icon: Trash2,
        title: "删除",
        label: "删除",
        className: "hover:text-[#2962FF]",
        onClick: (e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          handleDelete(resource);
        },
      });
    }
    return buttonList;
  }, [
    canEdit,
    canView,
    canDelete,
    resource,
    handleCopyResourceLink,
    showResourceEdit,
    showResourceDetail,
    handleDelete,
  ]);

  return (
    <div
      className={cn(
        "h-41 w-41 bg-muted group relative flex-shrink-0 overflow-hidden rounded",
        className,
      )}
    >
      <FileThumbnail
        className="size-full"
        name={resource.name}
        showFileName="hover"
        nameLines={1}
        fileUrl={resource.url!}
        buttons={buttons}
        buttonsLayout={{ layout: "grid", className: "gap-4" }}
        enablePreview={false}
        buttonContainerClassName="flex-col gap-2 bg-black/70 p-3"
      />
    </div>
  );
}

export { ResourceCard };
