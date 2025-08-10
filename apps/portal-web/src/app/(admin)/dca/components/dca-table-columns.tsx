import { z } from "zod";

import {
  createColumnHelper,
  EditableCellInput,
  type UpdateFieldDto,
} from "@/components/data-table";
import dayjs from "@/dayjs-config";
import {
  type DigitalContentDraft,
  toDigitalContentDraftStatusText,
  toDigitalContentDraftTypeText,
} from "@/features/digital-content-draft";

import { DcaTableAction } from "./dca-table-action";

const editDigitalContentDraftSchema = z.object({
  title: z.string().min(1, "请输入数字内容名称"),
});

const columnHelper = createColumnHelper<DigitalContentDraft>();

interface GetColumnsProps {
  handleUpdateDigitalContentDraft: (props: UpdateFieldDto) => void;
  showAssignTo?: boolean;
}

export function getColumns({
  handleUpdateDigitalContentDraft,
  showAssignTo = true,
}: GetColumnsProps) {
  const baseColumns = [
    columnHelper.accessor("title", {
      header: "数字内容名称",
      size: 200,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          rowIndex={row.index}
          schema={editDigitalContentDraftSchema.shape.title}
          table={table}
          updateField={handleUpdateDigitalContentDraft}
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
        const statusText = status
          ? toDigitalContentDraftStatusText(status)
          : "";
        return <span>{statusText}</span>;
      },
    }),
  ];

  const assignToColumn = showAssignTo
    ? [
        columnHelper.display({
          id: "assignToUser",
          header: "评审人",
          cell: ({ row }) => {
            const assignToUser = row.original.assignToUser;
            return (
              <div className="truncate">{assignToUser?.username || ""}</div>
            );
          },
        }),
      ]
    : [];

  const finalColumns = [
    columnHelper.display({
      id: "updateAt",
      header: "更新时间",
      cell: ({ row }) => {
        const updateAt = row.original.updateAt;
        return updateAt ? dayjs(updateAt).format("YYYY-MM-DD HH:mm:ss") : "";
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => <DcaTableAction data={row.original} />,
    }),
  ];

  return [...baseColumns, ...assignToColumn, ...finalColumns];
}
