"use client";

import { Eye, PenLine } from "lucide-react";

import { type TableType } from "@/components/data-table/types";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type Trigger } from "@/features/trigger";

interface TriggerWebsiteSettingEditCellProps {
  trigger: Trigger;
  onEdit: (trigger: Trigger) => void;
  onView: (trigger: Trigger) => void;
  table?: TableType;
}

export function TriggerWebsiteSettingEditCell({
  trigger,
  onEdit,
  onView,
  table,
}: TriggerWebsiteSettingEditCellProps) {
  const disableEdit = table?.options.meta?.context.disableEdit;

  const handleViewClick = () => {
    onView(trigger);
  };

  const handleEditClick = () => {
    onEdit(trigger);
  };

  return (
    <div className="size-full">
      <div className="flex items-center justify-start gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" onClick={handleViewClick}>
              <Eye size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>查看</TooltipContent>
        </Tooltip>

        {!disableEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" onClick={handleEditClick}>
                <PenLine size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
