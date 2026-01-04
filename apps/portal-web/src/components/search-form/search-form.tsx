"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Form, FormLabel } from "@/components/ui/form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useResponsiveCollapse } from "@/hooks";

import type * as React from "react";

export interface SearchFormColumn {
  /** 表单项标签 */
  label: string;
  /** 表单项字段名 */
  name: string;
  /** 表单项组件 */
  renderComponent: React.ReactNode;
  /** 是否直接渲染组件，不添加标签包装 */
  asChild?: boolean;
  /** 列宽度（像素），默认280px */
  width?: number;
}

export interface SearchFormProps {
  /** 表单项配置 */
  columns: SearchFormColumn[];
  /** 搜索按钮文本 */
  searchText?: string;
  /** 重置按钮文本 */
  resetText?: string;
  /** 是否显示加载状态 */
  isLoading?: boolean;
  /** 搜索回调函数 */
  onSearch: () => void;
  /** 重置回调函数 */
  onReset: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 暂时忽略
  form?: any;
}

/**
 * 通用搜索表单组件
 * 负责实现表单布局（表单项多的时候可以换行，且换行的时候每列的表单宽度要相同）和搜索、重置按钮
 * 支持响应式折叠：当表单项超过一行时自动折叠，只显示第一行，提供展开按钮
 */
export function SearchForm({
  columns,
  searchText = "查询",
  resetText = "重置",
  isLoading = false,
  onSearch,
  onReset,
  form,
}: SearchFormProps) {
  const formGridRef = useRef<HTMLDivElement>(null);
  const buttonContainerRef = useRef<HTMLDivElement>(null);

  // 计算动态列宽度
  const columnWidth = columns[0]?.width || 280;

  // 使用响应式折叠 hook
  const {
    containerRef,
    firstRowItems,
    remainingItems,
    shouldShowCollapse,
    isCollapsed,
    setIsCollapsed,
    maxColumnsPerRow,
  } = useResponsiveCollapse<SearchFormColumn>({
    items: columns,
    itemWidth: columnWidth,
    fixedButtonWidth: 160, // 3个按钮(展开+搜索+重置) = 2*48 + 16 + 2*12(gap) + 24(margin)
    gap: 12,
  });

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
      >
        <div
          ref={containerRef}
          className="bg-card border-border shadow-card flex flex-wrap items-start justify-between gap-2 rounded-lg border-[0.5px] p-5"
        >
          <Collapsible
            open={!isCollapsed || !shouldShowCollapse}
            onOpenChange={(open) => setIsCollapsed(!open)}
            className="flex w-full flex-wrap justify-between gap-2"
          >
            <div className="flex-1">
              {/* 第一行表单项 */}
              <div
                ref={formGridRef}
                className="grid items-start gap-3"
                style={{
                  gridTemplateColumns: `repeat(${maxColumnsPerRow}, ${columnWidth}px)`,
                }}
              >
                {firstRowItems.map((column) =>
                  column.asChild ? (
                    <div
                      key={column.name}
                      className="border-border flex w-full items-center gap-2 rounded-lg border-[0.5px] px-3 py-[7px]"
                    >
                      {column.renderComponent}
                    </div>
                  ) : (
                    <div
                      className="border-border flex w-full items-center gap-2 rounded-lg border-[0.5px] px-3 py-[7px]"
                      key={column.name}
                    >
                      <FormLabel
                        className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
                        htmlFor={column.name}
                      >
                        {column.label}
                      </FormLabel>
                      <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
                      <div className="w-full">{column.renderComponent}</div>
                    </div>
                  ),
                )}
              </div>

              {/* 折叠的剩余表单项 */}
              {shouldShowCollapse && remainingItems.length > 0 && (
                <CollapsibleContent>
                  <div
                    className="mt-3 grid items-start gap-3"
                    style={{
                      gridTemplateColumns: `repeat(${maxColumnsPerRow}, ${columnWidth}px)`,
                    }}
                  >
                    {remainingItems.map((column) =>
                      column.asChild ? (
                        <div
                          key={column.name}
                          className="border-border flex w-full items-center gap-2 rounded-lg border-[0.5px] px-3 py-[7px]"
                        >
                          {column.renderComponent}
                        </div>
                      ) : (
                        <div
                          className="border-border flex w-full items-center gap-2 rounded-lg border-[0.5px] px-3 py-[7px]"
                          key={column.name}
                        >
                          <FormLabel
                            className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
                            htmlFor={column.name}
                          >
                            {column.label}
                          </FormLabel>
                          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
                          <div className="w-full">{column.renderComponent}</div>
                        </div>
                      ),
                    )}
                  </div>
                </CollapsibleContent>
              )}
            </div>

            {/* 查询、重置和展开按钮 */}
            <div
              ref={buttonContainerRef}
              className="flex items-center justify-end gap-3 xl:self-start"
            >
              <Button
                className="w-[48px] rounded-lg text-xs leading-[18px]"
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
              >
                {searchText}
              </Button>
              <Button
                className="w-[48px] rounded-lg text-xs leading-[18px]"
                disabled={isLoading}
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onReset();
                  onSearch();
                }}
                size="sm"
                type="button"
              >
                {resetText}
              </Button>
              {/* 展开/收起按钮 */}
              {shouldShowCollapse && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CollapsibleTrigger asChild>
                      {isCollapsed ? (
                        <ChevronDown className="h-4 w-4 cursor-pointer" />
                      ) : (
                        <ChevronUp className="h-4 w-4 cursor-pointer" />
                      )}
                    </CollapsibleTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isCollapsed ? "展开" : "收起"}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </Collapsible>
        </div>
      </form>
    </Form>
  );
}
