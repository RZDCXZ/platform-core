"use client";

import { type Table } from "@tanstack/react-table";
import { Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useBulkCreateResource } from "./use-bulk-create-resource";

interface ResourceTableToolbarProps {
  table?: Table<unknown>;
  pagination?: React.ReactNode;
  onImport?: () => void;
}

export function ResourceTableToolbar({ onImport }: ResourceTableToolbarProps) {
  const { isLoading, setStage, resourcesTobeCreate } =
    useBulkCreateResource();
  return (
    <div className="flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-start gap-2 text-sm">
        <div>批量插入资源</div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          disabled={isLoading || !resourcesTobeCreate.length}
          onClick={onImport}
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
