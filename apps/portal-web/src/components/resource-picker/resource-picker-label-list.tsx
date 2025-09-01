"use client";

import { LoadingOverlay } from "@/components/loading";
import { ScrollArea } from "@/components/ui/scroll-area";

import { useResourcePicker } from "./use-resource-picker";

export function ResourcePickerLabelList() {
  const { labels, selectedLabelId, labelLoading, handleChangeLabel } =
    useResourcePicker();
  return (
    <div className="w-full">
      <div className="h-8 px-2 py-1.5 text-sm font-semibold">标签分类</div>
      <LoadingOverlay
        className="w-full"
        isLoading={labelLoading}
        overlayClassName="bg-white/50!"
      >
        <ScrollArea
          className="h-[252px] w-full px-[14px]"
          scrollHideDelay={100}
        >
          {labels.length ? (
            <div className="flex w-full flex-col">
              {labels.map((label, index) => (
                <div
                  key={index}
                  className={`h-7 w-full rounded-[4px] ${selectedLabelId === label.id ? "bg-primary text-primary-foreground" : "bg-transparent"} cursor-pointer overflow-hidden text-ellipsis px-2 py-1 text-sm leading-5`}
                  onClick={async () => {
                    await handleChangeLabel(
                      selectedLabelId === label.id ? undefined : label.id,
                    );
                  }}
                >
                  {label.name}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-black/35">
              暂无标签
            </div>
          )}
        </ScrollArea>
      </LoadingOverlay>
    </div>
  );
}
