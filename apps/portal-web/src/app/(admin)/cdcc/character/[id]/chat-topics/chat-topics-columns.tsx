import { createColumnHelper } from "@repo/ui/data-table";
import { FilePreview } from "@repo/ui/file-preview";
import { Square, SquareCheck } from "@repo/ui/icons";
import { TextTruncate } from "@repo/ui/text-truncate";

import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";

const columnHelper = createColumnHelper<ChatTopicWithAccessPolicy>();
interface ChatTopicColumnsProps {
  onSetPolicy?: (chatTopic: ChatTopicWithAccessPolicy) => void;
  canPublish?: boolean;
}

export const getChatTopicColumns = ({
  onSetPolicy,
  canPublish,
}: ChatTopicColumnsProps) => {
  return [
    columnHelper.accessor("id", {
      header: "聊天主题 ID",
    }),
    columnHelper.accessor("avatarUrl", {
      header: "聊天主题头像",
      cell: ({ row }) =>
        row.original.avatarUrl ? (
          <FilePreview file={row.original.avatarUrl} />
        ) : null,
    }),
    columnHelper.accessor("coverImageUrl", {
      header: "聊天主题封面图",
      cell: ({ row }) =>
        row.original.coverImageUrl ? (
          <FilePreview file={row.original.coverImageUrl} />
        ) : null,
    }),
    columnHelper.accessor("title", {
      header: "标题",
      cell: ({ row }) => (
        <TextTruncate maxLength={15} text={row.original.title} />
      ),
    }),
    columnHelper.accessor("subtitle", {
      header: "副标题",
      cell: ({ row }) => (
        <TextTruncate maxLength={15} text={row.original.subtitle || ""} />
      ),
    }),
    columnHelper.accessor("accessPolicy", {
      header: "已上架",
      cell: ({ row }) => (
        <div
          className={!canPublish ? "cursor-not-allowed opacity-20" : ""}
          onClick={() => {
            onSetPolicy?.(row.original);
          }}
        >
          {row.original.accessPolicy ? (
            <SquareCheck size={24} />
          ) : (
            <Square size={24} />
          )}
        </div>
      ),
    }),
  ];
};
