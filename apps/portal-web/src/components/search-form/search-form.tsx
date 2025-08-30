"use client";

import { RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormLabel } from "@/components/ui/form";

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
  // 计算动态列宽度
  const columnWidth = columns[0]?.width || 280;

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
      >
        <div className="bg-card border-border flex flex-wrap justify-between gap-2 rounded-lg border-[0.5px] p-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          {/* 表单项 */}
          <div
            className="grid flex-1 items-start gap-3"
            style={{
              gridTemplateColumns: `repeat(auto-fill, ${columnWidth}px)`,
            }}
          >
            {columns.map((column) =>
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

          {/* 查询和重置按钮 */}
          <div className="flex items-center justify-end gap-3 xl:self-start">
            <Button
              className="w-[70px] rounded-lg text-xs leading-[18px]"
              color="primary"
              disabled={isLoading}
              size="sm"
              type="submit"
            >
              <Search />
              {searchText}
            </Button>
            <Button
              className="w-[70px] rounded-lg text-xs leading-[18px]"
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
              <RotateCcw />
              {resetText}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
