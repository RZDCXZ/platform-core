"use client";

import { Eye, FilePen } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  type UpdateFieldDto,
} from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import dayjs from "@/dayjs-config";
import { type DigitalContentDraft } from "@/features/digital-content-draft";
import {
  toDigitalContentDraftStatusText,
  toDigitalContentDraftTypeText,
} from "@/features/digital-content-draft";
import { permissions } from "@/lib/route";

import { editDigitalContentDraftSchema } from "./schema";
import { useDigitalContentDraft } from "./use-digital-content-draft";

const columnHelper = createColumnHelper<DigitalContentDraft>();

export const getDcaColumns = ({
  handleUpdate,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
}) => [
  columnHelper.accessor("title", {
    header: "数字内容名称",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="title"
        rowIndex={row.index}
        schema={editDigitalContentDraftSchema.shape.title}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("audioTrackMetadata.title", {
    header: "文件名称",
    cell: ({ cell }) => {
      const fileName = cell.getValue();
      return <div className="truncate">{fileName || ""}</div>;
    },
  }),
  columnHelper.accessor("audioTrackMetadata.author", {
    header: "作者",
    cell: ({ cell }) => {
      const author = cell.getValue();
      return <div className="truncate">{author || ""}</div>;
    },
  }),
  columnHelper.accessor("type", {
    header: "类型",
    cell: ({ cell }) => {
      const type = cell.getValue();
      const typeText = toDigitalContentDraftTypeText(type);
      return <span>{typeText}</span>;
    },
  }),
  columnHelper.accessor("status", {
    header: "状态",
    cell: ({ cell }) => {
      const status = cell.getValue();
      const statusText = status ? toDigitalContentDraftStatusText(status) : "";
      return <span>{statusText}</span>;
    },
  }),
  columnHelper.accessor("assignToUser", {
    header: "评审人",
    cell: ({ cell }) => {
      const assignToUser = cell.getValue();
      return <div className="truncate">{assignToUser?.username || ""}</div>;
    },
  }),
  columnHelper.accessor("updateAt", {
    header: "更新时间",
    cell: ({ cell }) => {
      const updateAt = cell.getValue();
      return updateAt ? dayjs(updateAt).format("YYYY-MM-DD HH:mm:ss") : "";
    },
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => <DcaTableAction data={row.original} />,
  }),
];

function DcaTableAction({ data }: { data: DigitalContentDraft }) {
  const { handleOpenDetailDrawer, openAnnotationModal } =
    useDigitalContentDraft();

  return (
    <div className="inline-flex w-fit space-x-2">
      <Tooltip>
        <TooltipTrigger>
          <Eye
            className="cursor-pointer"
            size={16}
            onClick={() => {
              handleOpenDetailDrawer(data);
            }}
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
              onClick={() => {
                openAnnotationModal(data);
              }}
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
