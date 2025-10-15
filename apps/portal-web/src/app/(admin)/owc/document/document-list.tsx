"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

import { DocumentFormDialog } from "./document-form-dialog";
import { useDocument } from "./use-document";

export function DocumentList() {
  const {
    documents,
    currentDocument,
    selectDocument,
    isLoading,
    createDocument,
    canEdit,
  } = useDocument();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  return (
    <div className="w-50 flex h-full flex-col">
      {/* 新建按钮 */}
      <div className="mb-4 mt-5 flex items-center justify-center">
        {canEdit && (
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="w-18 h-8 rounded-lg text-xs"
            variant="outline"
          >
            新建文档
          </Button>
        )}
      </div>

      {/* 文档列表 */}
      <div className="flex-1 overflow-auto">
        <div>
          {documents.map((doc) => (
            <Button
              key={doc.id}
              type="button"
              onClick={() => selectDocument(doc)}
              variant="ghost"
              className={`h-8 w-full justify-start px-2 py-1.5 font-normal ${
                currentDocument?.id === doc.id ? "bg-sidebar-accent" : ""
              }`}
              disabled={isLoading}
            >
              <span className="truncate">{doc.name}</span>
            </Button>
          ))}

          {documents.length === 0 && (
            <div className="text-muted-foreground flex items-center justify-center py-8">
              <span className="text-sm">暂无文档</span>
            </div>
          )}
        </div>
      </div>

      <DocumentFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onConfirm={createDocument}
      />
    </div>
  );
}
