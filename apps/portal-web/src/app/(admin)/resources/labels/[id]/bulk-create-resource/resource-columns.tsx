"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import { createColumnHelper, EditableCellInput } from "@repo/ui/data-table";
import { FileThumbnail } from "@repo/ui/file-preview";
import { RotateCw, Trash } from "@repo/ui/icons";

import { importResourceItemSchema } from "./schema";
import type { ResourceWithCreationState } from "./types";
import { ResourceCreationState } from "./types";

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
    // icon: <XCircle className="!text-error/70" size={16} />,
    text: "失败",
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
}) => {
  return [
    columnHelper.accessor("file", {
      header: "资源",
      cell: ({ getValue, row }) => (
        <div>
          <FileThumbnail file={getValue()} />
          {row.original.errors?.file ? (
            <div className="ui-mt-1 ui-text-sm ui-text-error ui-whitespace-nowrap">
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
    columnHelper.accessor("key", {
      header: "资源 KEY",
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="key"
          error={cell.row.original.errors?.key}
          rowIndex={row.index}
          schema={importResourceItemSchema.shape.key}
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
          <span>{ResourceCreationMap[getValue()].text}</span>
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => (
        <div className="inline-flex w-fit space-x-2">
          {row.original.state === ResourceCreationState.WAITING ? (
            <Button
              aria-label="Dummy delete resource"
              className="!text-error/70 hover:!bg-error/20"
              color="ghost"
              disabled={loading}
              onClick={(event) => {
                event.stopPropagation();
                remove(row.index);
              }}
              shape="square"
              size="sm"
            >
              <Trash size={16} />
            </Button>
          ) : null}
          {row.original.state === ResourceCreationState.FAILED ? (
            <Button
              aria-label="Dummy retry to create resource"
              color="ghost"
              onClick={() => {
                retry(row.index);
              }}
              shape="square"
              size="sm"
            >
              <RotateCw size={16} />
            </Button>
          ) : null}
        </div>
      ),
    }),
  ];
};
