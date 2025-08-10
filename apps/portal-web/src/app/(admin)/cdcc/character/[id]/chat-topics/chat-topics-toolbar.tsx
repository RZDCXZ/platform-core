import { type Table } from "@tanstack/react-table";
import { ArrowUpDown, Download, Upload } from "lucide-react";
import { useMemo } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type ChatTopic } from "@/features/chat-topics";
import { ShelfStatus } from "@/features/common/shelf";
import { permissions } from "@/lib/route";

import { useChatTopic } from "./use-chat-topics";

interface ChatTopicToolbarProps {
  table?: Table<ChatTopic>;
  pagination?: React.ReactNode;
}
export function ChatTopicToolbar({ pagination }: ChatTopicToolbarProps) {
  const {
    chatTopics,
    showAllAccessPolicyOperation,
    setShowSortChatTopicModal,
  } = useChatTopic();

  const listedCount = useMemo(
    () => chatTopics.filter((char) => char.accessPolicy).length,
    [chatTopics],
  );
  const isAllListed = useMemo(() => {
    if (!chatTopics.length) return true;
    return chatTopics.every((char) => char.accessPolicy);
  }, [chatTopics]);

  const isAllUnlisted = useMemo(() => {
    if (!chatTopics.length) return true;
    return chatTopics.every((char) => !char.accessPolicy);
  }, [chatTopics]);

  return (
    <div className="bg-card border-border-table flex items-center justify-between gap-3 border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.cdcc.publish]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              showAllAccessPolicyOperation(ShelfStatus.LIST);
            }}
            size="sm"
          >
            <Upload size={16} />
            <span>该页全上架</span>
          </Button>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllUnlisted}
            onClick={() => {
              showAllAccessPolicyOperation(ShelfStatus.UNLIST);
            }}
            size="sm"
          >
            <Download size={16} />
            <span>该页全下架</span>
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.cdcc.sort]}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                className="gap-1.5 rounded-lg"
                variant="outline"
                disabled={!listedCount}
                onClick={() => {
                  setShowSortChatTopicModal(true);
                }}
                size="sm"
              >
                <ArrowUpDown size={24} />
                <span>调整顺序</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="rounded-lg">
              {listedCount > 0
                ? "调整已上架聊天主题展示顺序"
                : "仅可对已上架聊天主题进行顺序调整"}
            </TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}
