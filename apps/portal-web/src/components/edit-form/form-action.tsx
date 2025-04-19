'use client';

import { type ReactNode } from 'react';

import { cn } from '@repo/ui/helpers';

export interface FormActionProps {
  children: ReactNode;
  /** 自定义类名
   * 可以通过以下类名控制对齐方式：
   * - justify-start：靠左对齐
   * - justify-center：居中对齐
   * - justify-end：靠右对齐（默认）
   */
  className?: string;
}

export function FormAction({ children, className }: FormActionProps) {
  return (
    <div className={cn('flex gap-3 w-full p-5 justify-end', className)}>
      {children}
    </div>
  );
}
