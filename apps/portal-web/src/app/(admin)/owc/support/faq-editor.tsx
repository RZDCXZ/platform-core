"use client";

import { PenLine, Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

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
import { type FaqSection } from "@/features/website-content/types";

import { FaqFormDialog } from "./faq-form-dialog";
import { FaqItem } from "./faq-item";
import { SortList } from "./sort-list";
import { useSupport } from "./use-support";

export function FaqEditor() {
  const {
    currentSection,
    sections,
    setSections,
    selectSection,
    isLoading,
    handleTitleChange,
    saveSection,
    deleteSection,
    addFaqItem,
    updateFaqItem,
    deleteFaqItem,
    setIsContentChanged,
    canEdit
  } = useSupport();

  const [editNameDialogOpen, setEditNameDialogOpen] = useState(false);
  const [deletePopoverOpen, setDeletePopoverOpen] = useState(false);
  // 处理FAQ项目重排序
  const handleItemsReorder = useCallback(
    (reorderedItems: NonNullable<typeof currentSection>["items"]) => {
      if (!currentSection || !reorderedItems) return;
      // 直接更新整个items数组以反映新的顺序
      const updatedSection: FaqSection = {
        ...currentSection,
        items: reorderedItems,
      };
      const currentIndex = sections.indexOf(currentSection);
      const nextSections = sections.map((s, i) =>
        i === currentIndex ? updatedSection : s,
      );
      setSections(nextSections);
      selectSection(updatedSection);
      setIsContentChanged(true);
    },
    [currentSection, sections, setSections, selectSection, setIsContentChanged],
  );

  // 没有选择分类时的显示
  if (!currentSection) {
    return (
      <div className="text-muted-foreground flex h-full items-center justify-center">
        请先选择或新建分类
      </div>
    );
  }

  const handleDelete = async () => {
    if (currentSection) {
      await deleteSection(currentSection);
      setDeletePopoverOpen(false);
    }
  };

  const handleRename = async (title: string) => {
    handleTitleChange(title);
    const ok = await saveSection();
    return ok;
  };

  return (
    <>
      <div className="flex h-full flex-col">
        <div className="border-border mb-3 flex items-center justify-between border-b-[0.5px] p-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <h2 className="font-medium">
              {currentSection.title || "基本信息"}
            </h2>
          </div>
          { canEdit && (
            <div className="flex items-center gap-3 flex-shrink-0">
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
                        您即将删除分类 "{currentSection.title}"。确定要继续吗？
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
                        确定
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Plus
                    onClick={() => addFaqItem()}
                    className="size-4 cursor-pointer"
                  />
                </TooltipTrigger>
                <TooltipContent>添加FAQ</TooltipContent>
              </Tooltip>
            </div>
          ) }
        </div>

        <div className="-m-4 flex-1 overflow-auto px-2">
          <SortList
            items={currentSection.items || []}
            onItemsChange={handleItemsReorder}
            isLoading={isLoading}
            dragId="faq-item"
            showDragHandle={false}
            itemClassName="hover:bg-transparent"
            renderItem={(item, index) => (
              <FaqItem
                item={item}
                index={index}
                onUpdate={updateFaqItem}
                onDelete={deleteFaqItem}
                disabled={!canEdit}
              />
            )}
            disabled={!canEdit}
          />
        </div>
      </div>

      <FaqFormDialog
        open={editNameDialogOpen}
        onOpenChange={setEditNameDialogOpen}
        onConfirm={handleRename}
        defaultValue={currentSection.title || ""}
      />
    </>
  );
}
