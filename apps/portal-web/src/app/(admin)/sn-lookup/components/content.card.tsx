import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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
      className={cn("bg-card w-[360px] flex-none rounded-lg !p-0", {
        "w-[744px]": wide,
        "w-[1128px]": large,
      })}
    >
      <CardContent className="!p-0">{children}</CardContent>
    </Card>
  );
}

export { ContentCard };
