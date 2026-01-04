"use client";

import { GripVertical, XCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type FaqItem as FaqItemType } from "@/features/website-content/types";

interface FaqItemProps {
  item: FaqItemType;
  index: number;
  onUpdate: (item: FaqItemType, index: number) => void;
  onDelete: (index: number) => void;
  disabled?: boolean;
}

export function FaqItem({
  item,
  index,
  onUpdate,
  onDelete,
  disabled = false,
}: FaqItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [deletePopoverOpen, setDeletePopoverOpen] = useState(false);

  const handleQuestionChange = (value: string) => {
    onUpdate({ ...item, question: value }, index);
  };

  const handleAnswerChange = (value: string) => {
    onUpdate({ ...item, answer: value }, index);
  };

  const handleDelete = () => {
    onDelete(index);
    setDeletePopoverOpen(false);
  };

  return (
    <Card
      className="group relative w-full cursor-default rounded p-4 shadow-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => !deletePopoverOpen && setIsHovered(false)}
    >
      {/* 拖拽图标 */}
      {!disabled && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 cursor-grab">
          <GripVertical size={16} />
        </div>
      )}

      {isHovered && !disabled && (
        <Popover open={deletePopoverOpen} onOpenChange={setDeletePopoverOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <XCircle className="text-foreground absolute -right-2 -top-2 h-5 w-5 cursor-pointer" />
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>删除</TooltipContent>
          </Tooltip>
          <PopoverContent className="w-80">
            <div className="space-y-3">
              <div className="space-y-1">
                <h4 className="font-medium">确认删除</h4>
                <p className="text-muted-foreground text-sm">
                  您即将删除这个FAQ项。确定要继续吗？
                </p>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeletePopoverOpen(false)}
                >
                  取消
                </Button>
                <Button variant="destructive" size="sm" onClick={handleDelete}>
                  确定
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      )}

      <div className="space-y-3 pl-10">
        {!disabled ? (
          <>
            <Textarea
              value={item.question || ""}
              onChange={(e) => handleQuestionChange(e.target.value)}
              placeholder="输入问题文本"
              className="resize-none border-none p-0 font-semibold text-blue-600 shadow-none focus-visible:ring-0"
              style={{ minHeight: "auto" }}
            />
            <Textarea
              value={item.answer || ""}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="输入回答文本"
              className="resize-none border-none p-0 shadow-none focus-visible:ring-0"
              style={{ minHeight: "auto" }}
            />
          </>
        ) : (
          <>
            <div className="font-semibold text-blue-600 shadow-none">
              {item.question || ""}
            </div>
            <div>{item.answer || ""}</div>
          </>
        )}
      </div>
    </Card>
  );
}
