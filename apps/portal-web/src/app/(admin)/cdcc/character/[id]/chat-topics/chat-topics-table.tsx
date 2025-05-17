"use client";

import { ControlledDataTable } from "@repo/ui/data-table";
import { X, ArrowUpDown } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { getChatTopicColumns } from "./chat-topics-columns";
import { SortList } from "./sort-list";
import { useChatTopic } from "./use-chat-topics";

function ChatTopicTable() {
  const {
    characterName,
    chatTopics,
    chatTopicInfo,
    accessPolicyOperationRef,
    showAccessPolicyOperation,
    handleSetPolicy,
    showAllAccessPolicyOperation,
    handleSetAllPolicies,
    batchOperationType,
    allAccessPolicyOperationRef,
    tableInstance,
    amount,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    sortChatTopicRef,
    showSortChatTopicModal,
    handleSetDisplayOrder,
    resetSortList,
    isAllListed,
    isAllUnlisted,
    listedCount,
    canPublish,
  } = useChatTopic();

  const chatTopicColumns = getChatTopicColumns({
    onSetPolicy: showAccessPolicyOperation,
    canPublish,
  });

  return (
    <>
      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-3" />
            <div className="inline-flex items-center gap-3">
              <PermissionGuard requiredPermissions={[permissions.cdcc.sort]}>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      aria-label="Show role"
                      color="ghost"
                      disabled={!listedCount}
                      onClick={showSortChatTopicModal}
                      size="sm"
                    >
                      <ArrowUpDown size={24} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {listedCount > 0
                      ? "调整已上架聊天主题展示顺序"
                      : "仅可对已上架聊天主题进行顺序调整"}
                  </TooltipContent>
                </Tooltip>
              </PermissionGuard>
              <PermissionGuard requiredPermissions={[permissions.cdcc.publish]}>
                <Button
                  className="hidden md:flex"
                  color="primary"
                  disabled={isAllListed}
                  onClick={() => {
                    showAllAccessPolicyOperation("put");
                  }}
                  size="sm"
                >
                  <span>该页全上架</span>
                </Button>
                <Button
                  className="hidden md:flex"
                  color="primary"
                  disabled={isAllUnlisted}
                  onClick={() => {
                    showAllAccessPolicyOperation("remove");
                  }}
                  size="sm"
                >
                  <span>该页全下架</span>
                </Button>
              </PermissionGuard>
            </div>
          </div>
          <ControlledDataTable
            columns={chatTopicColumns}
            data={chatTopics}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            ref={tableInstance}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
          />
        </CardContent>
      </Card>
      <Modal backdrop ref={accessPolicyOperationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">
          {chatTopicInfo?.accessPolicy
            ? "聊天主题下架确认"
            : "聊天主题上架确认"}
        </ModalHeader>
        <ModalBody>
          {chatTopicInfo?.accessPolicy
            ? `确认将 ${chatTopicInfo.title} 这个聊天主题从角色 ${characterName} 下架吗?`
            : `确认将 ${chatTopicInfo?.title} 这个聊天主题上架至角色 ${characterName} 吗?`}
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleSetPolicy}
              size="sm"
            >
              确认
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal backdrop ref={allAccessPolicyOperationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">
          {batchOperationType === "remove"
            ? "聊天主题下架确认"
            : "聊天主题上架确认"}
        </ModalHeader>
        <ModalBody>
          {batchOperationType === "remove"
            ? `确认将这 ${amount} 个聊天主题从角色 ${characterName} 下架吗?`
            : `确认将这 ${amount} 个聊天主题上架至角色 ${characterName} 吗?`}
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleSetAllPolicies}
              size="sm"
            >
              确认
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal
        backdrop
        className="overflow-hidden"
        onClose={() => {
          resetSortList();
        }}
        ref={sortChatTopicRef}
      >
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">上架聊天主题排序</ModalHeader>
        <ModalBody>
          <SortList />
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleSetDisplayOrder}
              size="sm"
            >
              确认
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </>
  );
}

export { ChatTopicTable };
