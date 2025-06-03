import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { TextTruncate } from "@/components/text-truncate";
import { Switch } from "@/components/ui/switch";
import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";

const columnHelper = createColumnHelper<ChatTopicWithAccessPolicy>();
interface ChatTopicColumnsProps {
  onSetPolicy?: (chatTopic: ChatTopicWithAccessPolicy) => void;
  canPublish?: boolean;
}

export const getChatTopicColumns = ({
  onSetPolicy,
  canPublish,
}: ChatTopicColumnsProps) => [
  columnHelper.accessor("id", {
    header: "聊天主题 ID",
  }),
  columnHelper.accessor("avatarUrl", {
    header: "聊天主题头像",
    cell: ({ row }) =>
      row.original.avatarUrl ? (
        <FilePreview
          file={row.original.avatarUrl}
          className="rounded-full bg-transparent"
        />
      ) : null,
  }),
  columnHelper.accessor("coverImageUrl", {
    header: "聊天主题封面图",
    cell: ({ row }) =>
      row.original.coverImageUrl ? (
        <FilePreview
          file={row.original.coverImageUrl}
          className="h-[44px] w-20 rounded-lg"
        />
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
