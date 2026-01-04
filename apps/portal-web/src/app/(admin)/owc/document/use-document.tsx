"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { MarkdownContent } from "@/features/document";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import {
  createDocumentAction,
  deleteDocumentAction,
  getDocumentAction,
  updateDocumentAction,
} from "./action";

interface HookProp {
  documents: MarkdownContent[];
}

const useHook = ({ documents = [] }: HookProp) => {
  const firstDocument = documents.length > 0 ? documents[0] : null;
  const [currentDocument, setCurrentDocument] =
    useState<MarkdownContent | null>(firstDocument);
  const [markdownContent, setMarkdownContent] = useState<string>(
    firstDocument?.content || "",
  );
  const [isContentChanged, setIsContentChanged] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.document.edit],
  });

  // 选择文档
  const selectDocument = async (document: MarkdownContent) => {
    try {
      setIsLoading(true);
      const result = await getDocumentAction(document.id);
      if (result.success && result.data) {
        setCurrentDocument(result.data);
        setMarkdownContent(result.data.content || "");
        setIsContentChanged(false);
      } else {
        toast.error("加载文档内容失败");
      }
    } catch (error) {
      toast.error("加载文档内容失败");
    } finally {
      setIsLoading(false);
    }
  };

  // 创建新文档
  const createDocument = async (name: string) => {
    try {
      setIsLoading(true);
      const result = await createDocumentAction({
        name,
        content: " ",
      });
      if (result.success && result.data) {
        toast.success("创建文档成功");
        // 依赖页面刷新获取最新数据
        await selectDocument(result.data);
        return true;
      } else {
        toast.error("创建文档失败");
        return false;
      }
    } catch (error) {
      toast.error("创建文档失败");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 保存文档内容
  const saveDocument = async () => {
    if (!currentDocument) return false;

    try {
      setIsLoading(true);
      const result = await updateDocumentAction(currentDocument.id, {
        content: markdownContent,
      });
      if (result.success && result.data) {
        toast.success("保存成功");
        setIsContentChanged(false);
        setCurrentDocument(result.data);
        return true;
      } else {
        toast.error("保存失败");
        return false;
      }
    } catch (error) {
      toast.error("保存失败");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 更新文档名称
  const updateDocumentName = async (name: string) => {
    if (!currentDocument) return false;

    try {
      setIsLoading(true);
      const result = await updateDocumentAction(currentDocument.id, {
        name,
      });
      if (result.success && result.data) {
        toast.success("更新文档名称成功");
        setCurrentDocument(result.data);
        // 依赖页面刷新获取最新数据
        return true;
      } else {
        toast.error("更新文档名称失败");
        return false;
      }
    } catch (error) {
      toast.error("更新文档名称失败");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 删除文档
  const deleteDocument = async (documentId: string) => {
    try {
      setIsLoading(true);
      const result = await deleteDocumentAction(documentId);
      if (result.success) {
        toast.success("删除文档成功");

        // 如果删除的是当前文档，选择第一个剩余文档
        if (currentDocument?.id === documentId) {
          const remainingDocs = documents.filter(
            (doc) => doc.id !== documentId,
          );
          if (remainingDocs.length > 0) {
            // 有剩余文档，选择第一个
            await selectDocument(remainingDocs[0]);
          } else {
            // 没有剩余文档，清除当前状态
            setCurrentDocument(null);
            setMarkdownContent("");
            setIsContentChanged(false);
          }
        }
        return true;
      } else {
        toast.error("删除文档失败");
        return false;
      }
    } catch (error) {
      toast.error("删除文档失败");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 处理 markdown 内容变化
  const handleMarkdownChange = (content: string) => {
    setMarkdownContent(content);
    setIsContentChanged(content !== (currentDocument?.content || ""));
  };

  return {
    documents,
    currentDocument,
    markdownContent,
    isContentChanged,
    isLoading,
    selectDocument,
    createDocument,
    saveDocument,
    updateDocumentName,
    deleteDocument,
    handleMarkdownChange,
    canEdit,
  };
};

const [useDocument, DocumentProvider] = createHookedContext(useHook);

export { DocumentProvider, useDocument };
