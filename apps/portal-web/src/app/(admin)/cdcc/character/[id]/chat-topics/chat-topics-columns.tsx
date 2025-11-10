import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FilePreview } from "@/components/file-preview";
import { TextTruncate } from "@/components/text-truncate";
import { Switch } from "@/components/ui/switch";
import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import {
  createAccessPolicyInChatTopics,
  deleteAccessPolicyInChatTopics,
} from "./action";
import { useChatTopic } from "./use-chat-topics";

const columnHelper = createColumnHelper<ChatTopicWithAccessPolicy>();

export const useChatTopicColumns = () => {
  const { showChatTopicDetail, characterId, characterName } = useChatTopic();
  const { hasPermission: canPublish } = usePermission({
    requiredPermissions: [permissions.cdcc.publish],
  });
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleShelf = async (chatTopic: ChatTopicWithAccessPolicy) => {
    const isListed = !!chatTopic.accessPolicy;
    const operationName = isListed ? "下架" : "上架";
    const description = isListed
      ? `确认将 ${chatTopic.title} 这个聊天主题从角色 ${characterName} 下架吗?`
      : `确认将 ${chatTopic.title} 这个聊天主题上架至角色 ${characterName} 吗?`;

    await confirm({
      title: `聊天主题${operationName}确认`,
      description,
      onConfirm: async () => {
        try {
          if (isListed) {
            await deleteAccessPolicyInChatTopics(chatTopic, characterId);
          } else {
            await createAccessPolicyInChatTopics(chatTopic, characterId);
          }
          toaster.success(`${operationName}成功`);
        } catch (error) {
          toaster.error(`${operationName}失败，请重试`);
        }
      },
    });
  };

  return [
    columnHelper.accessor("title", {
      header: "标题",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => <TextTruncate text={row.original.title} />,
    }),
    columnHelper.accessor("subtitle", {
      header: "副标题",
      maxSize: 480,
      cell: ({ row }) => <TextTruncate text={row.original.subtitle || ""} />,
    }),
    columnHelper.accessor("avatarUrl", {
      header: "聊天主题头像",
      cell: ({ row }) =>
        row.original.avatarUrl ? (
          <FilePreview
            file={row.original.avatarUrl}
            className="rounded bg-transparent"
          />
        ) : null,
    }),
    columnHelper.accessor("coverImageUrl", {
      header: "聊天主题封面图",
      cell: ({ row }) =>
        row.original.coverImageUrl ? (
          <FilePreview
            file={row.original.coverImageUrl}
            className="!w-auto rounded"
            objectFit="contain"
          />
        ) : null,
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<ChatTopicWithAccessPolicy>[] = [
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            permissions: routes.apps.cdcc.chatTopics.permissions,
            handler: showChatTopicDetail,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
    columnHelper.accessor("accessPolicy", {
      header: "已上架",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.accessPolicy}
          onCheckedChange={() => {
            if (canPublish) {
              handleShelf(row.original);
            }
          }}
          disabled={!canPublish}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};
