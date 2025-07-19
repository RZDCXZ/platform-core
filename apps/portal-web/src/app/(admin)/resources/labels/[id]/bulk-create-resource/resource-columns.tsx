"use client";

import { RotateCw, Trash2 } from "lucide-react";

import { createColumnHelper, EditableCellInput } from "@/components/data-table";
import type { UpdateFieldDto } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { importResourceItemSchema } from "./schema";
import { ResourceCreationState } from "./types";

import type { ResourceWithCreationState } from "./types";

export const ResourceCreationMap = {
  [ResourceCreationState.WAITING]: {
    // icon: <Loader2 className="animate-spin text-gray-400" size={16} />,
    text: "等待中",
  },
  [ResourceCreationState.PROCESSING]: {
    // icon: <RefreshCw className="animate-spin text-blue-500" size={16} />,
    text: "导入中",
  },
  [ResourceCreationState.SUCCESS]: {
    // icon: <CheckCircle className="text-success" size={16} />,
    text: "成功",
  },
  [ResourceCreationState.FAILED]: {
    // icon: <XCircle className="text-error/70!" size={16} />,
    text: "失败",
  },
  [ResourceCreationState.EXISTS]: {
    text: "资源已存在",
  },
};

const columnHelper = createColumnHelper<ResourceWithCreationState>();
export const getResourceCreationColumns = ({
  handleUpdate,
  remove,
  retry,
  loading,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  retry: (index: number) => void;
  remove: (index: number) => void;
  loading: boolean;
}) => [
  columnHelper.accessor("file", {
    header: "资源",
    cell: ({ row }) => (
      <div className="flex items-center gap-3 pl-4">
        <FilePreview
          className="border-1 h-[56px] w-[56px] rounded"
          fileThumbnailClassName="![width:auto] ![height:auto] object-contain！"
          file={row.original.file}
        />
        {row.original.errors?.file ? (
          <div className="flex h-[56px] w-[56px] items-center justify-center text-sm font-normal leading-5 text-[#1E2328]">
            {row.original.errors.file}
          </div>
        ) : null}
      </div>
    ),
  }),
  columnHelper.accessor("name", {
    header: "资源名",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        error={cell.row.original.errors?.name}
        rowIndex={row.index}
        schema={importResourceItemSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("contentType", {
    header: "文件类型",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="contentType"
        error={cell.row.original.errors?.contentType}
        rowIndex={row.index}
        schema={importResourceItemSchema.shape.contentType}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("state", {
    header: "进度",
    cell: ({ getValue }) => (
      <div className="flex items-center gap-1">
        {/* {ResourceCreationMap[value].icon} */}
        <Tooltip>
          <TooltipTrigger asChild>
            <span>{ResourceCreationMap[getValue()].text}</span>
          </TooltipTrigger>
          <TooltipContent>
            {ResourceCreationMap[getValue()].text === "资源已存在"
              ? "该资源已存在，如果需要重新上传，请先删除原有的文件资源"
              : ResourceCreationMap[getValue()].text}
          </TooltipContent>
        </Tooltip>
      </div>
    ),
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => (
      <div className="inline-flex w-fit space-x-2">
        {row.original.state === ResourceCreationState.WAITING ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Dummy delete resource"
                className="text-error/70! hover:bg-error/20!"
                color="ghost"
                disabled={loading}
                onClick={(event) => {
                  event.stopPropagation();
                  remove(row.index);
                }}
                size="sm"
                variant="ghost"
              >
                <Trash2 size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>删除</TooltipContent>
          </Tooltip>
        ) : null}
        {row.original.state === ResourceCreationState.FAILED ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Dummy retry to create resource"
                color="ghost"
                onClick={() => {
                  retry(row.index);
                }}
                size="sm"
              >
                <RotateCw size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>重试</TooltipContent>
          </Tooltip>
        ) : null}
      </div>
    ),
  }),
];
