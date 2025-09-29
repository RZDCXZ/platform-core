import { ReactNode } from "react";

interface CpbTabContentProps {
  title: string;
  toolbar?: ReactNode;
  children: ReactNode;
}
export function CpbTabContent({
  title,
  toolbar,
  children,
}: CpbTabContentProps) {
  return (
    <div className="flex size-full flex-col">
      <div className="border-separator flex h-16 w-full shrink-0 items-center gap-3 border-b p-4">
        <span className="text-foreground text-sm font-medium">{title}</span>
        {toolbar}
      </div>
      <div className="w-full grow overflow-hidden">
        <div className="size-full overflow-auto px-4 py-6">{children}</div>
      </div>
    </div>
  );
}
