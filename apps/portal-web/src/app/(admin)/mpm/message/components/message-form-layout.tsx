import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MessageFormLayoutProps {
  title: string;
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  actions: React.ReactNode;
  className?: string;
}

export function MessageFormLayout({
  title,
  leftPanel,
  rightPanel,
  actions,
  className,
}: MessageFormLayoutProps) {
  return (
    <Card
      className={cn(
        "bg-card border-border flex h-full w-full min-w-[768px] flex-col gap-0 rounded py-0 shadow-sm",
        className,
      )}
    >
      {/* Content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - fixed width */}
        <div className="border-border flex w-96 flex-col border-r">
          {/* Title - fixed at top of left panel */}
          <div className="border-border flex h-12 items-center border-b px-5">
            <div className="text-foreground/80 text-sm font-medium leading-tight">
              {title}
            </div>
          </div>
          {/* Scrollable content */}
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
            {leftPanel}
          </div>
        </div>

        {/* Right Panel - flexible width */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
          {rightPanel}
        </div>
      </div>

      {/* Footer Actions - Fixed at bottom */}
      <div className="border-border flex justify-end gap-3 border-t px-5 py-3">
        {actions}
      </div>
    </Card>
  );
}
