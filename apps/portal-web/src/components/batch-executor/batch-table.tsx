"use client";

import { type BatchExecutorOptions } from "./use-batch-executor";

export interface BatchTableProps<T, R> extends BatchExecutorOptions<T, R> {
  open: boolean;
  title: string;
  onClose: () => void;
}

export function BatchTable<T, R>({
  open: _open,
  title: _title,
  onClose: _onClose,
  items: _items,
  execute: _execute,
  concurrency: _concurrency,
  onProgress: _onProgress,
}: BatchTableProps<T, R>) {
  // TODO: 实现批量表格展示组件
  return null;
}
