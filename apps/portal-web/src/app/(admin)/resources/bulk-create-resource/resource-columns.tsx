"use client";

import { RotateCw, Trash2 } from "lucide-react";
import { useState } from "react";

import { createColumnHelper, EditableCellInput, TableAction, TableActions, UpdateFieldDto } from "@/components/data-table";
import { FileViewer } from "@/components/file-viewer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { importResourceItemSchema } from "./schema";
import { ResourceCreationState } from "./types";
import { useBulkCreateResource } from "./use-bulk-create-resource";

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
export const useResourceCreationColumns = () => {
  const {
    retry,
  } = useBulkCreateResource();
  const [resourcesTobeCreate, setResourcesTobeCreate] = useState<
    ResourceWithCreationState[]
  >([]);
  const handleUpdateField = ({ rowIndex, columnId, value }: UpdateFieldDto) => {
    const newList = [...resourcesTobeCreate];
    const row = newList[rowIndex];
    const column = columnId as keyof ResourceWithCreationState;
    const newRow = {
      ...row,
      [column]: value,
      errors: {
        ...row.errors,
        [column]: undefined,
      },
    };
    newList[rowIndex] = newRow;
    setResourcesTobeCreate(newList);
  };
  const handleRemove = (index: number) => {
    setResourcesTobeCreate((prevList) => {
      const newList = [...prevList];
      newList.splice(index, 1);
      return newList;
    });
  };
  return [
    columnHelper.accessor("file", {
      header: "资源",
      meta: { inlineEditing: true },
      cell: ({ row }) => (
        <div className="flex items-center gap-3 pl-4">
          <FileViewer fileUrl={row.original.file} type={row.original.contentType} objectFit="cover" size="xs" />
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
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          error={cell.row.original.errors?.name}
          rowIndex={row.index}
          schema={importResourceItemSchema.shape.name}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("contentType", {
      header: "文件类型",
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="contentType"
          error={cell.row.original.errors?.contentType}
          rowIndex={row.index}
          schema={importResourceItemSchema.shape.contentType}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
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
      size: 76,
      cell: ({ row }) => {
        const actions: TableAction<ResourceWithCreationState>[] = [];
        if (row.original.state === ResourceCreationState.WAITING) {
          actions.push({
            type: "button",
            label: "删除",
            icon: Trash2,
            handler: () => {
              handleRemove(row.index);
            },
            className: "text-error hover:text-error",
          });
        }
        if (row.original.state === ResourceCreationState.FAILED) {
          actions.push({
            type: "button",
            label: "重试",
            icon: RotateCw,
            handler: () => {
              retry(row.index);
            },
          });
        }
        return <TableActions actions={actions} data={row.original} />;
      },

    }),
  ];
};
