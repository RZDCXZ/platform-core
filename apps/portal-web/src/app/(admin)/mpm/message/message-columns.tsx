"use client";

import { format } from "date-fns";
import { Eye, Edit, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import {
  toMessageStatusText,
  getRecipientText,
  getChannelConfigTexts,
  type Message,
} from "@/features/message";
import { permissions, routes } from "@/lib/route";

import { useMessages } from "./use-message";

const columnHelper = createColumnHelper<Message>();

export const useMessageColumns = () => {
  const { showDeleteConfirm } = useMessages();
  const router = useRouter();

  return [
    columnHelper.accessor("title", {
      header: "消息标题",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <TextTruncate
          text={row.original.title}
          lines={1}
          className="max-w-76"
        />
      ),
    }),

    columnHelper.accessor("channelConfig", {
      header: "渠道类型",
      cell: ({ row }) => {
        const channelTexts = getChannelConfigTexts(row.original.channelConfig);
        return channelTexts.join(", ");
      },
    }),

    columnHelper.accessor("tags", {
      header: "标签",
      size: 270,
      cell: ({ row }) =>
        row.original.tags && row.original.tags.length > 0 ? (
          <div className="max-w-96">
            <SmartTagList
              tags={row.original.tags.map((tag, index) => ({
                value: index,
                label: tag,
                color: "#2CADE4",
              }))}
              renderType="tag"
              className="w-full"
            />
          </div>
        ) : null,
    }),

    columnHelper.accessor("createAt", {
      header: "创建时间",
      size: 160,
      cell: ({ row }) =>
        row.original.createAt
          ? format(new Date(row.original.createAt), "yyyy-MM-dd HH:mm:ss")
          : "--",
    }),

    columnHelper.accessor("messageStatus", {
      header: "状态",
      size: 96,
      cell: ({ row }) => toMessageStatusText(row.original.messageStatus),
    }),

    columnHelper.accessor("recipient", {
      header: "收件人",
      size: 96,
      cell: ({ row }) => getRecipientText(row.original.recipient),
    }),

    columnHelper.display({
      id: "actions",
      header: "操作",
      size: 104,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const message = row.original;
        const canDelete =
          message.messageStatus === "DRAFT" ||
          message.messageStatus === "FAILED" ||
          message.messageStatus === "EXPIRED";

        const actions: TableAction<Message>[] = [];

        // 只有草稿状态的消息才可以编辑
        if (message.messageStatus === "DRAFT") {
          actions.push({
            type: "button",
            label: "编辑",
            icon: Edit,
            permissions: [permissions.mpm.message.edit],
            handler: () => {
              const firstChannelType = message.channelConfig?.[0]?.channelType;
              if (firstChannelType === "APPPUSH") {
                router.push(
                  routes.apps.mpm.message.appPushEdit.path(message.id),
                );
              } else if (firstChannelType === "INSITE") {
                router.push(
                  routes.apps.mpm.message.insiteEdit.path(message.id),
                );
              }
            },
          });
        }

        actions.push({
          type: "button",
          label: "详细信息",
          icon: Eye,
          permissions: [permissions.mpm.message.view],
          handler: () => {
            const firstChannelType = message.channelConfig?.[0]?.channelType;
            if (firstChannelType === "APPPUSH") {
              router.push(
                routes.apps.mpm.message.appPushDetail.path(message.id),
              );
            } else if (firstChannelType === "INSITE") {
              router.push(
                routes.apps.mpm.message.insiteDetail.path(message.id),
              );
            }
          },
        });

        // 只在特定状态下添加删除按钮
        if (canDelete) {
          actions.push({
            type: "button",
            label: "删除",
            icon: Trash2,
            className: "text-error/70! hover:bg-error/5!",
            permissions: [permissions.mpm.message.delete],
            handler: () => {
              showDeleteConfirm(message.id);
            },
          });
        }

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
