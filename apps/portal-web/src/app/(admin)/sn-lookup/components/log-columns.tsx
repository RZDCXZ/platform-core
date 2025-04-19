"use client";

import { useRef } from "react";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { X } from "@repo/ui/icons";
import { Modal, ModalBody } from "@repo/ui/modal";

import { type DeviceLogWithContent } from "@/app/(admin)/sn-lookup/use-log";
import {
  toDeviceLogsModerationText,
  toDeviceLogSourceText,
  toDeviceLogTypeText,
} from "@/features/device-logs";

import { UserInfoDrawer } from "./user-info-drawer";

interface PayloadViewerProps {
  log: DeviceLogWithContent;
}

function PayloadViewer({ log }: PayloadViewerProps) {
  const modalRef = useRef<HTMLDialogElement>(null);

  const formatJSON = (jsonString: string) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- ignore type check
      const obj = JSON.parse(jsonString);
      return JSON.stringify(obj, null, 2);
    } catch (error) {
      return jsonString;
    }
  };

  return (
    <>
      <div
        className="truncate cursor-pointer hover:text-primary"
        onClick={() => {
          modalRef.current?.showModal();
        }}
      >
        {toDeviceLogSourceText(log.source) || log.source}/
        {toDeviceLogTypeText(log.type) || log.type}: {log.payload}
      </div>

      <Modal className="w-11/12 max-w-4xl" ref={modalRef}>
        <form method="dialog">
          <Button
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalBody>
          <pre className="bg-gray-100 p-4 rounded-lg overflow-auto max-h-[60vh] text-sm">
            {log.payload ? formatJSON(log.payload) : ""}
          </pre>
        </ModalBody>
      </Modal>
    </>
  );
}

const columnHelper = createColumnHelper<DeviceLogWithContent>();

export const getLogColumns = () => {
  return [
    columnHelper.accessor("id", {
      header: "日志 ID",
      cell: ({ row }) => row.original.id.slice(-6),
    }),
    columnHelper.accessor("createAt", {
      header: "发生时间",
      enableSorting: true,
      cell: ({ row }) => ymdhms(row.original.createAt ?? "--"),
    }),
    columnHelper.accessor("type", {
      header: "类别",
      cell: ({ row }) =>
        toDeviceLogTypeText(row.original.type) || row.original.type,
    }),
    columnHelper.accessor("userId", {
      header: "所属用户",
      cell: ({ row }) => {
        return <UserInfoDrawer userId={row.original.userIds?.[0]} />;
      },
    }),
    columnHelper.accessor("source", {
      header: "来源",
      cell: ({ row }) =>
        toDeviceLogSourceText(row.original.source) || row.original.source,
    }),
    columnHelper.accessor("moderation", {
      header: "是否敏感",
      cell: ({ row }) => toDeviceLogsModerationText(row.original),
    }),
    columnHelper.accessor("content", {
      header: "操作内容",
      cell: ({ row }) => {
        const log = row.original;
        if (log.content) {
          return log.content;
        }
        return <PayloadViewer log={log} />;
      },
    }),
  ];
};
