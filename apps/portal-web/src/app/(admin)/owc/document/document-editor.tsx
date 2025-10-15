"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { PenLine, Check, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";

import { MarkdownEditor } from "@/components/markdown-editor/editor";
import { MarkdownPreviewer } from "@/components/markdown-editor/preview";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { permissions } from "@/lib/route";

import { DocumentFormDialog } from "./document-form-dialog";
import { useDocument } from "./use-document";

export function DocumentEditor() {
  const {
    currentDocument,
    markdownContent,
    isContentChanged,
    isLoading,
    saveDocument,
    updateDocumentName,
    deleteDocument,
    handleMarkdownChange,
    canEdit,
  } = useDocument();

  const [editNameDialogOpen, setEditNameDialogOpen] = useState(false);
  const [deletePopoverOpen, setDeletePopoverOpen] = useState(false);

  // 没有选择文档时的显示
  if (!currentDocument) {
    return (
      <div className="text-muted-foreground flex h-full items-center justify-center">
        请先选择或新建文档
      </div>
    );
  }

  const handleDelete = async () => {
    if (currentDocument) {
      await deleteDocument(currentDocument.id);
      setDeletePopoverOpen(false);
    }
  };

  return (
    <>
      <div className="flex h-full flex-col">
        <div className="border-border mb-3 flex items-center justify-between border-b-[0.5px] p-4">
          <div className="flex items-center gap-3">
            <h2 className="font-medium">{currentDocument.name}</h2>
            <PermissionGuard
              requiredPermissions={[permissions.owc.document.edit]}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <PenLine
                    onClick={() => setEditNameDialogOpen(true)}
                    className="size-4 cursor-pointer"
                  />
                </TooltipTrigger>
                <TooltipContent>重命名</TooltipContent>
              </Tooltip>
              <Popover
                open={deletePopoverOpen}
                onOpenChange={setDeletePopoverOpen}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                      <Trash2 className="text-error size-4 cursor-pointer" />
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent>删除</TooltipContent>
                </Tooltip>
                <PopoverContent className="w-80">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-medium">确认删除</h4>
                      <p className="text-muted-foreground text-sm">
                        您即将删除文档 "{currentDocument.name}"。确定要继续吗？
                      </p>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeletePopoverOpen(false)}
                        disabled={isLoading}
                      >
                        取消
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDelete}
                        disabled={isLoading}
                      >
                        {isLoading && (
                          <Loader2 size={14} className="mr-1 animate-spin" />
                        )}
                        确定
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </PermissionGuard>
          </div>
          <PermissionGuard
            requiredPermissions={[permissions.owc.document.edit]}
          >
            <Button
              onClick={saveDocument}
              disabled={!isContentChanged || isLoading}
              className="h-8 rounded-lg text-xs"
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={12} />
              ) : (
                <Check className="size-3" />
              )}
              保存
            </Button>
          </PermissionGuard>
        </div>

        {/* Markdown 编辑器 */}
        <div className="flex-1 overflow-hidden">
          {canEdit ? (
            <MarkdownEditor
              defaultValue={currentDocument.content || ""}
              value={markdownContent}
              onValueChange={handleMarkdownChange}
              placeholder="请输入 Markdown 内容..."
              showToolbar={true}
              height="100%"
              className="border-border h-full rounded-lg"
              uploadDir={uploadPaths.officialWebsite.document.file}
            />
          ) : (
            <MarkdownPreviewer content={currentDocument.content || ""} />
          )}
        </div>
      </div>

      <DocumentFormDialog
        open={editNameDialogOpen}
        onOpenChange={setEditNameDialogOpen}
        onConfirm={updateDocumentName}
        defaultValue={currentDocument.name}
      />
    </>
  );
}
