import { type Table } from "@tanstack/react-table";
import { ArrowUpDown, Download, Upload } from "lucide-react";
import { useMemo, useState } from "react";

import { BatchProgress } from "@/components/batch-executor";
import { useConfirmDialog } from "@/components/dialog";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import dayjs from "@/dayjs-config";
import { type ChatTopic } from "@/features/chat-topics";
import { ShelfStatus } from "@/features/common/shelf";
import { permissions } from "@/lib/route";

import {
  createAccessPolicyInChatTopics,
  deleteAccessPolicyInChatTopics,
} from "./action";
import { useChatTopic } from "./use-chat-topics";

interface ChatTopicToolbarProps {
  table?: Table<ChatTopic>;
  pagination?: React.ReactNode;
}
export function ChatTopicToolbar({ pagination }: ChatTopicToolbarProps) {
  const { chatTopics, characterId, characterName, setShowSortChatTopicModal } =
    useChatTopic();
  const { confirm } = useConfirmDialog();
  const [showBatchProgress, setShowBatchProgress] = useState(false);
  const [batchOperationType, setBatchOperationType] = useState<ShelfStatus>();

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

  // 筛选需要处理的聊天主题
  const chatTopicsToProcess = useMemo(() => {
    return batchOperationType === ShelfStatus.LIST
      ? chatTopics.filter((chatTopic) => !chatTopic.accessPolicy)
      : chatTopics.filter((chatTopic) => chatTopic.accessPolicy);
  }, [chatTopics, batchOperationType]);

  const handleBatchShelf = async (operation: ShelfStatus) => {
    const operationName = operation === ShelfStatus.LIST ? "上架" : "下架";
    const description = `确认将该页聊天主题全部从角色 ${characterName} ${operationName}吗?`;

    await confirm({
      title: `角色${operationName}确认`,
      description,
      onConfirm: async () => {
        setBatchOperationType(operation);
        setShowBatchProgress(true);
      },
    });
  };

  return (
    <div className="bg-card border-border-table flex items-center justify-between gap-3 border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.cdcc.publish]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              handleBatchShelf(ShelfStatus.LIST);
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
              handleBatchShelf(ShelfStatus.UNLIST);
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
      <BatchProgress
        open={showBatchProgress}
        title={`${
          batchOperationType === ShelfStatus.UNLIST
            ? "聊天主题下架"
            : "聊天主题上架"
        }进度`}
        onClose={() => {
          setShowBatchProgress(false);
          setBatchOperationType(undefined);
        }}
        items={chatTopicsToProcess}
        execute={async (item: ChatTopic, index: number) => {
          const order = dayjs().unix() - index / 1000;
          if (batchOperationType === ShelfStatus.LIST) {
            await createAccessPolicyInChatTopics(item, characterId, order);
          } else {
            await deleteAccessPolicyInChatTopics(item, characterId);
          }
        }}
        concurrency={5}
        showCancelButton={false}
      />
    </div>
  );
}
