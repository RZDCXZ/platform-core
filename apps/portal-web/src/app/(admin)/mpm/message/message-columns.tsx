"use client";

import { format } from "date-fns";
import { Eye, Edit, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { withKey } from "@/app/(admin)/mpm/utils";
import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { SmartTagList } from "@/components/smart-tag-list";
import {
  toMessageStatusText,
  getRecipientText,
  getChannelConfigTexts,
  type Message,
} from "@/features/push/message";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { deleteMessageAction } from "./action";

const columnHelper = createColumnHelper<Message>();

export const useMessageColumns = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const key = searchParams.get("key");
  const toaster = useToast();
  const { confirm } = useConfirmDialog();

  return [
    columnHelper.accessor("title", {
      header: "消息标题",
      maxSize: 480,
      meta: {
        fixed: "left",
      },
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
      maxSize: 480,
      cell: ({ row }) =>
        row.original.tags && row.original.tags.length > 0 ? (
          <SmartTagList
            tags={row.original.tags.map((tag, index) => ({
              value: index,
              label: tag,
            }))}
            renderType="tag"
            preferredWidth={480}
          />
        ) : null,
    }),

    columnHelper.accessor("createAt", {
      header: "创建时间",
      cell: ({ row }) =>
        row.original.createAt
          ? format(new Date(row.original.createAt), "yyyy-MM-dd HH:mm:ss")
          : "--",
    }),

    columnHelper.accessor("messageStatus", {
      header: "状态",
      cell: ({ row }) => toMessageStatusText(row.original.messageStatus),
    }),

    columnHelper.accessor("recipient", {
      header: "收件人",
      cell: ({ row }) => getRecipientText(row.original.recipient),
    }),

    columnHelper.display({
      id: "actions",
      header: "操作",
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
                  withKey(
                    routes.apps.mpm.message.appPushEdit.path(message.id),
                    key,
                  ),
                );
              } else if (firstChannelType === "INBOX") {
                router.push(
                  withKey(
                    routes.apps.mpm.message.inboxEdit.path(message.id),
                    key,
                  ),
                );
              }
            },
          });
        }

        actions.push({
          type: "button",
          label: "查看",
          icon: Eye,
          permissions: [permissions.mpm.message.view],
          handler: () => {
            const firstChannelType = message.channelConfig?.[0]?.channelType;
            if (firstChannelType === "APPPUSH") {
              router.push(
                withKey(
                  routes.apps.mpm.message.appPushDetail.path(message.id),
                  key,
                ),
              );
            } else if (firstChannelType === "INBOX") {
              router.push(
                withKey(
                  routes.apps.mpm.message.inboxDetail.path(message.id),
                  key,
                ),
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
            handler: async () => {
              try {
                await confirm({
                  title: "确认删除",
                  description: `您即将删除消息 ${message.title}。您确定要继续吗？`,
                  onConfirm: async () => {
                    const response = await deleteMessageAction(message.id);
                    if (response.success) {
                      toaster.success("消息删除成功");
                    } else {
                      toaster.error(response.message || "消息删除失败");
                    }
                  },
                });
              } catch {
                toaster.error("删除失败，请重试");
              }
            },
          });
        }

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
