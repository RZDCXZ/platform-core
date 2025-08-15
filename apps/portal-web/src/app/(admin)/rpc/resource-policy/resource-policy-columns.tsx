"use client";

import { PenLine, RefreshCcw, Trash2 } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import dayjs from "@/dayjs-config";
import {
  ResourcePolicy,
  toResourcePolicyResourceTypeText,
} from "@/features/resource-policy";

const columnHelper = createColumnHelper<ResourcePolicy>();

interface ResourcePolicyColumnsProps {
  onShowSyncDialog: (resourcePolicy: ResourcePolicy) => void;
  onDelete: (
    resourcePolicyId: string,
    resourcePolicyDisplayName: string
  ) => void;
  onEdit: (resourcePolicy: ResourcePolicy) => void;
  canDelete: boolean;
  canEdit: boolean;
  canSync: boolean;
}

export const getResourcePolicyColumns = ({
  onShowSyncDialog,
  onDelete,
  onEdit,
  canDelete,
  canEdit,
  canSync,
}: ResourcePolicyColumnsProps) => [
  columnHelper.accessor("partner", {
    id: "partner",
    header: "合作伙伴",
    minSize: 216,
    maxSize: 400,
    grow: true,
    cell: ({ row }) => {
      const partner = row.original.partner;
      const partnerName = partner?.name || "--";
      const partnerId = partner?.id ? `(${partner.id})` : "--";

      return (
        <div className="flex flex-col">
          <TextTruncate text={partnerName} lines={1} />
          <TextTruncate
            text={partnerId}
            lines={1}
            className="text-foreground/40 text-xs"
          />
        </div>
      );
    },
  }),
  columnHelper.accessor("resourceType", {
    header: "资源类型",
    size: 88,
    cell: ({ getValue }) => toResourcePolicyResourceTypeText(getValue()),
  }),
  columnHelper.display({
    id: "resource",
    header: "资源",
    minSize: 216,
    maxSize: 400,
    grow: true,
    cell: ({ row }) => {
      const { resource, title } = row.original;

      const resourceName = title || "--";
      const resourceId = resource ? `(${resource})` : "--";

      return (
        <div className="flex flex-col">
          <TextTruncate text={resourceName} lines={1} />
          <TextTruncate
            text={resourceId}
            lines={1}
            className="text-foreground/40 text-xs"
          />
        </div>
      );
    },
  }),
  columnHelper.accessor("updateAt", {
    header: "更新时间",
    size: 176,
    cell: ({ getValue }) => {
      const date = getValue();
      return date ? dayjs(date).format("YYYY-MM-DD HH:mm:ss") : "--";
    },
  }),
  columnHelper.accessor("displayOrder", {
    size: 112,
    header: "展示顺序",
  }),
  ...(canDelete || canEdit || canSync ? [columnHelper.display({
    id: "actions",
    size: 104,
    meta: {
      fixed: "right",
    },
    header: "操作",
    cell: ({ row }) => (
      <ResourcePolicyTableActions
        resourcePolicy={row.original}
        onShowSyncDialog={onShowSyncDialog}
        onDelete={onDelete}
        onEdit={onEdit}
        canDelete={canDelete}
        canEdit={canEdit}
        canSync={canSync}
      />
    ),
  })] : [])
];

function ResourcePolicyTableActions({
  resourcePolicy,
  onShowSyncDialog,
  onDelete,
  onEdit,
  canDelete,
  canEdit,
  canSync,
}: {
  resourcePolicy: ResourcePolicy;
  onShowSyncDialog: (resourcePolicy: ResourcePolicy) => void;
  onDelete: (id: string, displayName: string) => void;
  onEdit: (resourcePolicy: ResourcePolicy) => void;
  canDelete: boolean;
  canEdit: boolean;
  canSync: boolean;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
      {canEdit && <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label="编辑资源访问策略"
            className="!h-4 !p-0"
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              // 实现编辑功能
              onEdit(resourcePolicy);
            }}
          >
            <PenLine size={16} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>编辑</TooltipContent>
      </Tooltip>}

      {canSync && <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label="同步资源访问策略"
            className="!h-4 !p-0"
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onShowSyncDialog(resourcePolicy);
            }}
          >
            <RefreshCcw size={16} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>同步</TooltipContent>
      </Tooltip>}

      {canDelete && <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-label="删除资源访问策略"
            className="text-error/70! !h-4 !p-0"
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(
                resourcePolicy.id,
                resourcePolicy.displayName,
              );
            }}
          >
            <Trash2 size={16} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>删除</TooltipContent>
      </Tooltip>}
    </div >
  );
}
