"use client";

import { Upload, X } from "lucide-react";

import { TextTruncate } from "@/components/text-truncate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { useBulkCreateResource } from "./use-bulk-create-resource";

export function ResourceTableToolbar() {
  const { isLoading, setStage, label, handleCreate, resourcesTobeCreate } =
    useBulkCreateResource();
  return (
    <div className="flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-start gap-2 text-sm">
        <div>为标签</div>
        <Badge
          style={{ color: label.color, backgroundColor: `${label.color}1A` }}
        >
          <TextTruncate maxLength={10} text={label.name} />
        </Badge>
        <div>批量插入资源</div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          disabled={isLoading || !resourcesTobeCreate.length}
          onClick={handleCreate}
        >
          <Upload size={16} />
          导入
        </Button>
        <Button
          disabled={isLoading}
          className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          onClick={() => {
            setStage("file-picker");
          }}
          variant="outline"
        >
          <X size={16} />
          取消
        </Button>
      </div>
    </div>
  );
}
