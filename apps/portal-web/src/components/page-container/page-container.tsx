import type { ReactNode } from 'react';

import { cn } from '@repo/ui/helpers';

import { PageTitle } from '@/components/page-title/page-title';
import type { PageTitleProps } from '@/components/page-title/page-title';

export interface PageContainerProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  title: string | ReactNode;
  breadCrumbItems?: PageTitleProps['breadCrumbItems'];
  layout?: 'vertical' | 'horizontal';
}

export function PageContainer({
  children,
  className,
  contentClassName,
  title,
  breadCrumbItems,
  layout = 'vertical',
}: PageContainerProps) {
  return (
    <div className={cn('flex min-h-full w-full flex-col', className)}>
      {title || breadCrumbItems ? (
        <PageTitle breadCrumbItems={breadCrumbItems} title={title} />
      ) : null}
      <div
        className={cn(
          'flex-1',
          'min-[320px]:mt-4',
          'md:mt-6',
          ' bg-[#F2F5F8]',
          contentClassName,
        )}
      >
        <div
          className={cn(
            layout === 'vertical' && 'space-y-4 md:space-y-6',
            layout === 'horizontal' && 'grid gap-4 md:gap-6 md:grid-cols-2',
            'h-full',
            contentClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
