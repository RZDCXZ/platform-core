import type { ReactNode } from 'react';

import { Card, CardBody } from '@repo/ui/cards';
import { cn } from '@repo/ui/helpers';

interface ContentCardProps {
  children: ReactNode;
  wide?: boolean;
  large?: boolean;
}

function ContentCard({
  children,
  wide = false,
  large = false,
}: ContentCardProps) {
  return (
    <Card
      className={cn('w-[344px] bg-base-100 flex-none', {
        'w-[712px]': wide,
        'w-[1080px]': large,
      })}
    >
      <CardBody>{children}</CardBody>
    </Card>
  );
}

export { ContentCard };
