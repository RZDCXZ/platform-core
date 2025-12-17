"use client";

import * as React from "react";

import type { TextTruncateProps } from "@/components/text-truncate/text-truncate";
import { cn } from "@/lib/utils";

interface DescriptionContextValue {
  defaultValue?: React.ReactNode;
  truncate?:
    | boolean
    | Pick<TextTruncateProps, "lines" | "maxLength" | "suffix">;
}

const DescriptionContext = React.createContext<DescriptionContextValue | null>(
  null,
);

const useDescriptionContext = () => {
  return React.useContext(DescriptionContext);
};

type DescriptionProps = React.HTMLAttributes<HTMLDivElement> & {
  // 没有值时显示的默认值
  defaultValue?: React.ReactNode;
  // truncate配置，可以是boolean，true表示启用超出截断，也可以是对象，对象的格式为{ lines: number, maxLength: number, suffix: string }
  truncate?:
    | boolean
    | Pick<TextTruncateProps, "lines" | "maxLength" | "suffix">;
};

function Description({
  className,
  children,
  defaultValue = "--",
  truncate,
  ...props
}: DescriptionProps) {
  const contextValue = React.useMemo(
    () => ({ defaultValue, truncate }),
    [defaultValue, truncate],
  );

  return (
    <DescriptionContext.Provider value={contextValue}>
      <div className={cn("text-sm", className)} {...props}>
        {children}
      </div>
    </DescriptionContext.Provider>
  );
}

export { Description, useDescriptionContext };
