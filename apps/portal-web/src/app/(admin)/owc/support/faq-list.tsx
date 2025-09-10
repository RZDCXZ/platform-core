"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

import { FaqFormDialog } from "./faq-form-dialog";
import { useSupport } from "./use-support";

export function FaqList() {
  const {
    sections,
    currentSection,
    selectSection,
    isLoading,
    createSection,
  } = useSupport();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  return (
    <div className="flex h-full flex-col">
      {/* 添加分类按钮 */}
      <div className="mb-4 mt-5 flex items-center justify-center">
        <Button
          onClick={() => setCreateDialogOpen(true)}
          className="w-18 h-8 rounded-lg text-xs"
          variant="outline"
        >
          添加分类
        </Button>
      </div>

      {/* 分类列表 */}
      <div className="flex-1 overflow-auto">
        <div>
          {sections.map((section, index) => (
            <Button
              key={index}
              type="button"
              onClick={() => selectSection(section)}
              variant="ghost"
              className={`h-8 w-full justify-start px-2 py-1.5 font-normal ${
                currentSection === section ? "bg-sidebar-accent" : ""
              }`}
              disabled={isLoading}
            >
              <span className="truncate">{section.title}</span>
            </Button>
          ))}

          {sections.length === 0 && (
            <div className="text-muted-foreground flex items-center justify-center py-8">
              <span className="text-sm">暂无分类</span>
            </div>
          )}
        </div>
      </div>

      <FaqFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onConfirm={createSection}
      />
    </div>
  );
}
