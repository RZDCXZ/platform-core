"use client";

import { Eye, PenLine } from "lucide-react";

import { type TableType } from "@/components/data-table/types";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EditableCellCustomContentProps {
  /**
   * 查看按钮点击回调
   */
  onView?: () => void;
  /**
   * 编辑按钮点击回调
   */
  onEdit?: () => void;
  /**
   * 表格实例
   */
  table?: TableType;
  /**
   * 是否隐藏查看按钮
   */
  hideView?: boolean;
  /**
   * 是否隐藏编辑按钮
   */
  hideEdit?: boolean;
}

export function EditableCellCustomContent({
  onView,
  onEdit,
  table,
  hideView = false,
  hideEdit = false,
}: EditableCellCustomContentProps) {
  const disableEdit = table?.options.meta?.context.disableEdit;

  return (
    <div className="size-full">
      <div className="flex items-center justify-start gap-1">
        {!hideView && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" onClick={onView}>
                <Eye size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看</TooltipContent>
          </Tooltip>
        )}

        {!hideEdit && !disableEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" onClick={onEdit}>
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

