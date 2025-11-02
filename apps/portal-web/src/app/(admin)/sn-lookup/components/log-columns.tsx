"use client";

import { ymdhms } from "@repo/ts-utils/time";
import React from "react";

import { createColumnHelper } from "@/components/data-table";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  DeviceLog,
  toDeviceLogsModerationText,
  toDeviceLogSourceText,
  toDeviceLogTypeText,
} from "@/features/device-logs";

import { UserInfoDrawer } from "./user-info-drawer";

interface PayloadViewerProps {
  log: DeviceLog;
}

function PayloadViewer({ log }: PayloadViewerProps) {
  const formatJSON = (jsonString: string) => {
    try {
      const obj = JSON.parse(jsonString);
      return JSON.stringify(obj, null, 2);
    } catch {
      return jsonString;
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="hover:text-primary cursor-pointer truncate">
          {toDeviceLogSourceText(log.source) || log.source}/
          {toDeviceLogTypeText(log.type) || log.type}: {log.payload}
        </div>
      </DialogTrigger>
      <DialogContent>
        <pre className="bg-background max-h-[60vh] overflow-auto rounded-lg p-4 text-sm">
          {log.payload ? formatJSON(log.payload) : ""}
        </pre>
      </DialogContent>
    </Dialog>
  );
}

const columnHelper = createColumnHelper<DeviceLog>();

export const getLogColumns = () => [
  columnHelper.accessor("id", {
    header: "日志 ID",
    cell: ({ row }) => (
      <span className="font-mono">{row.original.id.slice(-6)}</span>
    ),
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
    header: "相关用户",
    cell: ({ row }) => (
      <div className="flex">
        {row.original.userIds?.map((userId, index, array) => (
          <React.Fragment key={`${index + 1}`}>
            <UserInfoDrawer key={index} userId={userId} />
            {index < array.length - 1 && <span>，</span>}
          </React.Fragment>
        ))}
      </div>
    ),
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
  columnHelper.accessor("contentTranslated", {
    header: "操作内容",
    cell: ({ row }) => {
      const log = row.original;
      if (log.contentTranslated) {
        return log.contentTranslated;
      }
      return <PayloadViewer log={log} />;
    },
  }),
];
