"use client";

import { maskPhoneNumber } from "@repo/ts-utils/phone";
import { ymdhms } from "@repo/ts-utils/time";
import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import type { DeliveryRecord } from "@/features/delivery-record";
import {
  toChannelTypeText,
  toDeliveryRecordStatusText,
} from "@/features/delivery-record/dto";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<DeliveryRecord>();

export const useDeliveryRecordColumns = () => {
  return [
    columnHelper.accessor("message.title", {
      header: "消息标题",
      size: 268,
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <TextTruncate text={row.original?.message?.title} lines={1} />
      ),
    }),

    columnHelper.accessor("channelType", {
      header: "渠道类型",
      size: 96,
      cell: ({ row }) =>
        row.original?.channelType
          ? toChannelTypeText(row.original.channelType)
          : "--",
    }),

    columnHelper.accessor("message.tags", {
      header: "标签",
      size: 268,
      cell: ({ row }) => {
        const tags = row.original?.message?.tags;
        return tags && Array.isArray(tags) && tags.length > 0 ? (
          <SmartTagList
            tags={tags.map((tag, index) => ({
              value: `${tag}-${index}`,
              label: tag,
            }))}
            renderType="tag"
            className="w-full"
          />
        ) : (
          "--"
        );
      },
    }),

    columnHelper.accessor("createAt", {
      header: "创建时间",
      size: 176,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),

    columnHelper.accessor("status", {
      header: "状态",
      size: 112,
      cell: ({ row }) =>
        row.original?.status
          ? toDeliveryRecordStatusText(row.original.status)
          : "--",
    }),

    columnHelper.display({
      id: "recipient",
      header: "收件人",
      size: 112,
      cell: ({ row }) => {
        const recipient = row.original.recipient;
        if (recipient?.phone) {
          return maskPhoneNumber(recipient.phone) || "--";
        }
        // 如果没有手机号，展示收件人ID后六位
        if (recipient?.id) {
          const idLength = recipient.id.length;
          return idLength > 6 ? recipient.id.slice(-6) : recipient.id;
        }
        return "--";
      },
    }),

    columnHelper.display({
      id: "actions",
      header: "操作",
      size: 64,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<DeliveryRecord>[] = [
          {
            type: "link",
            label: "详细信息",
            icon: Eye,
            permissions: [permissions.mpm.deliveryRecord.view],
            href: routes.apps.mpm.deliveryRecord.detail.path(row.original.id),
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
