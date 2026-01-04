"use client";

import { RotateCw, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  TableAction,
  TableActions,
  UpdateFieldDto,
} from "@/components/data-table";

import { audioTrackToBeCreatedSchema } from "./schema";
import { AudioTrackCreationState, AudioTrackToBeCreated } from "./types";
import { useBulkUploadAudioTrack } from "./use-bulk-upload-audio-track";

const columnHelper = createColumnHelper<AudioTrackToBeCreated>();
export const useAudioTrackCreationColumns = () => {
  const { retry, setAudioTracksToBeCreated } = useBulkUploadAudioTrack();

  const handleRemove = (index: number) => {
    setAudioTracksToBeCreated((prevList) => {
      const newList = [...prevList];
      newList.splice(index, 1);
      return newList;
    });
  };

  const handleUpdateField = ({ rowIndex, columnId, value }: UpdateFieldDto) => {
    setAudioTracksToBeCreated((prevList) => {
      const newList = [...prevList];
      const row = newList[rowIndex];
      const column = columnId as keyof AudioTrackToBeCreated;
      const newRow = {
        ...row,
        [column]: value,
      };
      newList[rowIndex] = newRow;
      return newList;
    });
  };

  return [
    columnHelper.accessor("title", {
      header: "数字内容名称",
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          error={cell.row.original.errors?.title}
          rowIndex={row.index}
          schema={audioTrackToBeCreatedSchema.shape.title}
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
    columnHelper.accessor("artist", {
      header: "作者",
    }),
    columnHelper.accessor("state", {
      header: "状态",
      cell: ({ getValue }) => {
        const state = getValue() as AudioTrackCreationState;

        const stateConfig = {
          [AudioTrackCreationState.WAITING]: {
            label: "等待中",
            variant: "secondary" as const,
          },
          [AudioTrackCreationState.PROCESSING]: {
            label: "处理中",
            variant: "default" as const,
          },
          [AudioTrackCreationState.SUCCESS]: {
            label: "成功",
            variant: "default" as const,
          },
          [AudioTrackCreationState.FAILED]: {
            label: "失败",
            variant: "destructive" as const,
          },
        };

        const config = stateConfig[state];
        return <div>{config.label}</div>;
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      size: 76,
      cell: ({ row }) => {
        const actions: TableAction<AudioTrackToBeCreated>[] = [];
        if (row.original.state === AudioTrackCreationState.WAITING) {
          actions.push({
            type: "button",
            label: "删除",
            icon: Trash2,
            handler: () => {
              handleRemove(row.index);
            },
            className: "text-error/70! hover:bg-error/5!",
          });
        }
        if (row.original.state === AudioTrackCreationState.FAILED) {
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
