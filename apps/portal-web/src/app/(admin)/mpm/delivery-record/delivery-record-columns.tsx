"use client";

import { maskPhoneNumber } from "@repo/ts-utils/phone";
import { ymdhms } from "@repo/ts-utils/time";
import { Eye } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { withKey } from "@/app/(admin)/mpm/utils";
import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { SmartTagList } from "@/components/smart-tag-list";
import type { DeliveryRecord } from "@/features/push/delivery-record";
import { toDeliveryRecordStatusText } from "@/features/push/delivery-record";
import { toChannelTypeText } from "@/features/push/message";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<DeliveryRecord>();

export const useDeliveryRecordColumns = () => {
  const searchParams = useSearchParams();
  const key = searchParams.get("key");
  return [
    columnHelper.accessor("message.title", {
      header: "消息标题",
      maxSize: 480,
      meta: {
        fixed: "left",
      },
    }),

    columnHelper.accessor("channelType", {
      header: "渠道类型",
      cell: ({ row }) =>
        row.original?.channelType
          ? toChannelTypeText(row.original.channelType)
          : "--",
    }),

    columnHelper.accessor("message.tags", {
      header: "标签",
      maxSize: 480,
      cell: ({ row }) => {
        const tags = row.original?.message?.tags;
        return tags && Array.isArray(tags) && tags.length > 0 ? (
          <SmartTagList
            tags={tags.map((tag, index) => ({
              value: `${tag}-${index}`,
              label: tag,
            }))}
            renderType="tag"
            preferredWidth={480}
          />
        ) : (
          "--"
        );
      },
    }),

    columnHelper.accessor("createAt", {
      header: "创建时间",
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),

    columnHelper.accessor("status", {
      header: "状态",
      cell: ({ row }) =>
        row.original?.status
          ? toDeliveryRecordStatusText(row.original.status)
          : "--",
    }),

    columnHelper.display({
      id: "recipient",
      header: "收件人",
      cell: ({ row }) => {
        const recipient = row.original.recipient;
        if (recipient?.phone) {
          return maskPhoneNumber(recipient.phone) || "--";
        }
        // 如果没有手机号，展示收件人ID后六位
        if (recipient?.id) {
          const idLength = recipient.id.length;
          const displayId =
            idLength > 6 ? recipient.id.slice(-6) : recipient.id;
          return <span className="font-mono">{displayId}</span>;
        }
        return "--";
      },
    }),

    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<DeliveryRecord>[] = [
          {
            type: "link",
            label: "查看",
            icon: Eye,
            permissions: [permissions.mpm.deliveryRecord.view],
            href: withKey(
              routes.apps.mpm.deliveryRecord.detail.path(row.original.id),
              key,
            ),
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
