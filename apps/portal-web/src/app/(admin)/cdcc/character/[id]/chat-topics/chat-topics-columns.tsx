import { Eye } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<ChatTopicWithAccessPolicy>();
interface ChatTopicColumnsProps {
  onSetPolicy?: (chatTopic: ChatTopicWithAccessPolicy) => void;
  canPublish?: boolean;
  onShowDetail: (chatTopic: ChatTopicWithAccessPolicy) => void;
}

export const getChatTopicColumns = ({
  onSetPolicy,
  canPublish,
  onShowDetail
}: ChatTopicColumnsProps) => [
  columnHelper.accessor("title", {
    header: "标题",
    meta: {
      fixed: "left",
    },
    cell: ({ row }) => (
      <TextTruncate text={row.original.title} />
    ),
  }),
  columnHelper.accessor("subtitle", {
    header: "副标题",
    cell: ({ row }) => (
      <TextTruncate text={row.original.subtitle || ""} />
    ),
  }),
  columnHelper.accessor("avatarUrl", {
    header: "聊天主题头像",
    cell: ({ row }) =>
      row.original.avatarUrl ? (
        <FilePreview
          file={row.original.avatarUrl}
          className="bg-transparent rounded"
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
    size: 64,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => (
      <ChatTopicTableAction
        chatTopic={row.original}
        onShowDetail={onShowDetail}
      />
    ),
  }),
  columnHelper.accessor("accessPolicy", {
    header: "已上架",
    size: 72,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => (
      <Switch
        checked={!!row.original.accessPolicy}
        onCheckedChange={() => {
          onSetPolicy?.(row.original);
        }}
        disabled={!canPublish}
        className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
      />
    ),
  }),
];

function ChatTopicTableAction({
  chatTopic,
  onShowDetail,
}: {
  chatTopic: ChatTopicWithAccessPolicy;
  onShowDetail: (chatTopic: ChatTopicWithAccessPolicy) => void;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <PermissionGuard
        requiredPermissions={routes.apps.cdcc.chatTopics.permissions}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show chatTopic"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(chatTopic);
              }}
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>详细信息</TooltipContent>
        </Tooltip>
      </PermissionGuard>

    </div>
  );
}
