"use client";

import { Eye, FilePen } from "lucide-react";

import { useDca } from "@/app/(admin)/dca/context";
import { PermissionGuard } from "@/components/permission-guard";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type DigitalContentDraft } from "@/features/digital-content-draft";
import { permissions } from "@/lib/route";

interface DcaTableActionProps {
  data: DigitalContentDraft;
}

export function DcaTableAction({ data }: DcaTableActionProps) {
  const { setSelectedDraft, setEditingDraft } = useDca();

  const handleOpenDetailDrawer = () => {
    setSelectedDraft(data);
  };

  const openAnnotationModal = () => {
    setEditingDraft(data);
  };

  return (
    <div className="inline-flex w-fit space-x-2">
      <Tooltip>
        <TooltipTrigger>
          <Eye
            className="cursor-pointer"
            size={16}
            onClick={handleOpenDetailDrawer}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p>详情</p>
        </TooltipContent>
      </Tooltip>
      <PermissionGuard requiredPermissions={[permissions.dca.edit]}>
        <Tooltip>
          <TooltipTrigger>
            <FilePen
              className="cursor-pointer"
              size={16}
              onClick={openAnnotationModal}
            />
          </TooltipTrigger>
          <TooltipContent>
            <div className="line-clamp-3 max-w-xs overflow-hidden text-ellipsis whitespace-pre-line break-words">
              {data.annotation || "备注"}
            </div>
          </TooltipContent>
        </Tooltip>
      </PermissionGuard>
    </div>
  );
}
