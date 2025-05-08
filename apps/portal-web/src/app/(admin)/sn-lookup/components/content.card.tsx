import { Card, CardBody } from "@repo/ui/cards";
import { cn } from "@repo/ui/helpers";

import type { ReactNode } from "react";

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
      className={cn("bg-base-100 w-[344px] flex-none", {
        "w-[712px]": wide,
        "w-[1080px]": large,
      })}
    >
      <CardBody>{children}</CardBody>
    </Card>
  );
}

export { ContentCard };
