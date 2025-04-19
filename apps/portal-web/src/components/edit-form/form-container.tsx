'use client';

import React, { Children, type ReactNode, isValidElement } from 'react';

import { cn } from '@repo/ui/helpers';

import { FormItem } from './form-item';

export interface FormContainerProps {
  title?: string;
  children: ReactNode;
  /** 自定义类名
   * 可以通过以下类名控制：
   * 网格列数：
   * - grid-cols-1：单列
   * - md:grid-cols-2：中等屏幕双列（默认）
   * - md:grid-cols-3：中等屏幕三列
   * - md:grid-cols-4：中等屏幕四列
   *
   * 网格间距：
   * - gap-4：默认间距 (1rem)
   * - gap-6：较大间距 (1.5rem)
   * - gap-8：更大间距 (2rem)
   */
  className?: string;
}

export function FormContainer({
  title,
  children,
  className,
}: FormContainerProps) {
  return (
    <div className="gap-0 flex flex-col">
      {title ? (
        <div className="flex items-center gap-2 text-xl leading-7 font-semibold mb-6">
          {title}
        </div>
      ) : null}
      <div className={cn('grid grid-cols-1 gap-6', className)}>
        {Children.map(children, (child) => {
          if (!child) {
            return null;
          }

          if (isValidElement(child) && child.type === FormItem) {
            return child;
          }

          return <FormItem key={Math.random()}>{child}</FormItem>;
        })}
      </div>
    </div>
  );
}
