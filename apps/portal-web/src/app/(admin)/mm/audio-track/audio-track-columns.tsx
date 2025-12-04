"use client";
import { ymdhms } from "@repo/ts-utils/time";
import { Eye, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellCombobox,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { AudioTrack } from "@/features/audio-track/type";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteAudioTrackAction, updateAudioTrackAction } from "./action";
import { updateAudioTrackSchema } from "./schema";
import { useAudioTrack } from "./use-audio-track";

const columnHelper = createColumnHelper<AudioTrack>();

export const useAudioTrackColumns = () => {
  const toaster = useToast();
  const { suggestTags, setSelectedAudioTrack } = useAudioTrack();
  const { confirm } = useConfirmDialog();
  const tagOptions = suggestTags.map((tag) => ({
    label: tag,
    value: tag,
  }));

  const handleUpdateAudioTrack = async (
    id: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const updatePayload = { [columnId]: value };
      const response = await updateAudioTrackAction(id, updatePayload);
      if (response.success) {
        toaster.success("曲库列表更新成功");
      } else {
        toaster.error(response.message || "曲库列表更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    }
  };

  return [
    columnHelper.accessor("title", {
      header: "数字内容名称",
      maxSize: 480,
    }),
    columnHelper.accessor("tags", {
      header: "标签",
      size: 400,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="tags"
          editorProps={{
            options: tagOptions,
            classNames: "w-full",
            multiple: true,
            placeholder: "请选择或创建标签",
            searchAble: true,
            createAble: true,
            onCreateOption: (inputValue) => {
              const tag = inputValue.trim();
              tagOptions.push({
                value: tag,
                label: tag,
              });
              // 返回
              return {
                value: tag,
                label: tag,
              };
            },
          }}
          dataFieldName="tags"
          rowIndex={row.index}
          schema={updateAudioTrackSchema.shape.tags}
          table={table}
          updateField={({ columnId, value }) =>
            handleUpdateAudioTrack(row.original.id, columnId, value)
          }
          value={row.original.tags || []}
        />
      ),
    }),
    columnHelper.accessor("artist", {
      header: "作者",
    }),
    columnHelper.accessor("updateAt", {
      header: "更新时间",
      cell: ({ cell }) => {
        const time = cell.getValue();
        return time ? ymdhms(time) : "--";
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<AudioTrack>[] = [
          {
            type: "button",
            label: "查看",
            icon: Eye,
            handler: (data) => setSelectedAudioTrack(data),
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            permissions: [permissions.mm.audioTrack.delete],
            className: "text-error/70! hover:bg-error/5!",
            handler: async () => {
              try {
                await confirm({
                  title: "确认删除",
                  description: `您即将删除曲库 ${row.original.title}。您确定要继续吗？`,
                  onConfirm: async () => {
                    const response = await deleteAudioTrackAction(
                      row.original.id,
                    );
                    if (response.success) {
                      toaster.success("曲库删除成功");
                    } else {
                      toaster.error(response.message || "曲库删除失败");
                    }
                  },
                });
              } catch {
                toaster.error("删除失败，请重试");
              }
            },
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
