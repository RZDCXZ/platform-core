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
      className={cn("bg-base-100 w-[344px] flex-none", {
        "w-[712px]": wide,
        "w-[1080px]": large,
      })}
    >
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export { ContentCard };
