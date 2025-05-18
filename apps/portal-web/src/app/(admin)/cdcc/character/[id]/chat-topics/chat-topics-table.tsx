"use client";

import { ArrowUpDown } from "@repo/ui/icons";

import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
    showAccessPolicyOperation,
    handleSetPolicy,
    showAccessPolicyOptionModal,
    showAllAccessPolicyOperation,
    handleSetAllPolicies,
    batchOperationType,
    showAllAccessPolicyOptionModal,
    tableInstance,
    amount,
    handlePageChange,
    handleSortChange,
    handleSetDisplayOrder,
    showSortChatTopicModal,
    setShowSortChatTopicModal,
    sorting,
    pageIndex,
    pageSize,
    total,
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
                      onClick={() => {
                        setShowSortChatTopicModal(true);
                      }}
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
      <AlertDialog open={showAccessPolicyOptionModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {" "}
              {chatTopicInfo?.accessPolicy
                ? "聊天主题下架确认"
                : "聊天主题上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {chatTopicInfo?.accessPolicy
                ? `确认将 ${chatTopicInfo.title} 这个聊天主题从角色 ${characterName} 下架吗?`
                : `确认将 ${chatTopicInfo?.title} 这个聊天主题上架至角色 ${characterName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showAccessPolicyOperation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleSetPolicy}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showAllAccessPolicyOptionModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {batchOperationType === "remove"
                ? "聊天主题下架确认"
                : "聊天主题上架确认"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {batchOperationType === "remove"
                ? `确认将这 ${amount} 个聊天主题从角色 ${characterName} 下架吗?`
                : `确认将这 ${amount} 个聊天主题上架至角色 ${characterName} 吗?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showAllAccessPolicyOperation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleSetAllPolicies}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={showSortChatTopicModal}
        onOpenChange={setShowSortChatTopicModal}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>上架聊天主题排序</DialogTitle>
            <SortList />
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                取消
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleSetDisplayOrder}>
              确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { ChatTopicTable };
