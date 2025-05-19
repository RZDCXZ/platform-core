"use client";

import { FormLabel } from "@repo/ui/form";
import React, { type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";

export interface SearchFormColumn {
  /** 表单项标签 */
  label: string;
  /** 表单项字段名 */
  name: string;
  /** 表单项组件 */
  renderComponent: ReactNode;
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
  return (
    <Form {...form}>
      <form>
        <div className="bg-base-100 flex flex-col gap-2 rounded-[8px] p-5 xl:flex-row">
          {/* 表单项 */}
          <div className="grid flex-1 grid-cols-1 gap-x-1 gap-y-2 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {columns.map((column) => (
              <div className="grid w-full grid-cols-12" key={column.name}>
                <FormLabel
                  className="col-span-5 !justify-end self-start truncate"
                  htmlFor={column.name}
                  title={`${column.label}：`}
                />
                <div className="col-span-7">{column.renderComponent}</div>
              </div>
            ))}
          </div>

          {/* 查询和重置按钮 */}
          <div className="ml-6 flex items-center justify-end gap-2 xl:self-start">
            <Button
              color="primary"
              disabled={isLoading}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSearch();
              }}
              size="sm"
              type="button"
            >
              {searchText}
            </Button>
            <Button
              disabled={isLoading}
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
          </div>
        </div>
      </form>
    </Form>
  );
}
