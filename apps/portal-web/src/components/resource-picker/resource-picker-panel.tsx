"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { Search, X } from "lucide-react";
import { ChangeEvent, KeyboardEvent } from "react";

import { FileThumbnail } from "@/components/file-preview";
import { LoadingOverlay } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useResourcePicker } from "./use-resource-picker";

export function ResourcePickerPanel() {
  const {
    resources,
    setSelectResource,
    selectResource,
    keywords,
    setKeywords,
    handleResourcePickerSearch,
    loading,
  } = useResourcePicker();
  return (
    <>
      <div className="mb-6 flex h-8 w-full items-center justify-between gap-3">
        <div className="flex h-full grow items-center justify-center rounded-lg border">
          <Input
            placeholder="请输入资源名"
            className="h-full rounded-lg border-none shadow-none focus-visible:ring-0"
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setKeywords(lodash.trim(e.target.value));
            }}
            value={keywords}
            onKeyDown={async (e: KeyboardEvent<HTMLInputElement>) => {
              if (e.key === "Enter") {
                await handleResourcePickerSearch();
              }
            }}
          />
          {keywords && (
            <button
              type="button"
              onClick={() => {
                setKeywords("");
              }}
              className="bg-muted text-muted-foreground hover:text-foreground mr-2 size-[18px] rounded-full"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          type="button"
          onClick={handleResourcePickerSearch}
          disabled={loading}
        >
          <Search size={16} />
          查询
        </Button>
      </div>
      <LoadingOverlay
        className="w-full"
        isLoading={loading}
        overlayClassName="bg-white/50!"
      >
        <ScrollArea className="h-[460px] w-full" scrollHideDelay={100}>
          {resources.length ? (
            <div className="grid w-full auto-rows-[64px] grid-cols-6 gap-4">
              {resources.map((item, index) => (
                <div
                  key={index}
                  className="relative size-16 overflow-hidden rounded-[4px]"
                  onClick={() => {
                    setSelectResource(item);
                  }}
                >
                  <Tooltip key={item.id}>
                    <TooltipTrigger className="size-full">
                      <FileThumbnail
                        file={item.url || ""}
                        className="size-full"
                        fileThumbnailClassName="size-full object-cover"
                        objectFit="cover"
                      />
                      <div
                        className={`absolute left-0 top-0 z-10 size-16 cursor-pointer rounded-[4px] ${selectResource?.id === item.id && "border-primary border-[3px]"} hover:bg-black/30`}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{item.name}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-black/35">
              暂无符合条件资源
            </div>
          )}
        </ScrollArea>
      </LoadingOverlay>
    </>
  );
}
