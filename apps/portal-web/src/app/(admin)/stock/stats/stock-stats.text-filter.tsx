"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { XIcon } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { UploadableTextarea } from "@/components/uploadable-textarea";
import { cn } from "@/lib/utils";

interface StockStatsTextFilterProps {
  onChange?: (value: string[]) => void;
  value?: string[] | string;
  label: string;
  validate?: (value: string) => boolean;
}

export function StockStatsTextFilter({
  label,
  value = [],
  onChange,
  validate,
}: StockStatsTextFilterProps) {
  const normalizedValue = useMemo(
    () => (lodash.isArray(value) ? value : [value]),
    [value],
  );

  const [open, setOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [content, setContent] = useState<string>(normalizedValue.join("\n"));

  useEffect(() => {
    setContent(normalizedValue.join("\n"));
  }, [normalizedValue]);

  return (
    <Sheet
      open={open}
      onOpenChange={() => {
        setOpen(false);
        setContent(normalizedValue.join("\n"));
      }}
    >
      <SheetTrigger asChild>
        <div
          className={cn(
            "flex h-10 cursor-pointer flex-nowrap items-center justify-between gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-[14px]",
            {
              "bg-[#2962FF26]": normalizedValue.length > 0,
              "bg-[#0000000D]": normalizedValue.length === 0,
            },
          )}
        >
          <div
            className="flex flex-nowrap items-center justify-between gap-2"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
          >
            <div>{label}</div>
            {normalizedValue.length > 0 && (
              <Badge color="primary">{normalizedValue.length}</Badge>
            )}
          </div>
          {normalizedValue.length > 0 && (
            <Button
              color="ghost"
              onClick={() => {
                onChange?.([]);
                setContent("");
              }}
              size="sm"
            >
              <XIcon className="text-secondary" size={24} />
            </Button>
          )}
        </div>
      </SheetTrigger>
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[430px] rounded-none">
        <div className="flex h-full w-96 flex-col p-4 text-[14px]">
          <SheetHeader>
            <SheetTitle>{`筛选: ${label}`}</SheetTitle>
          </SheetHeader>
          <div className="grow overflow-y-scroll">
            <UploadableTextarea
              label={label}
              onChange={(val) => {
                setContent(val.join("\n"));
              }}
              onError={(has: boolean) => {
                setHasError(has);
              }}
              validate={validate}
              value={content}
            />
          </div>

          <div className="flex flex-none justify-end gap-4 text-[16px]">
            <Button
              color="primary"
              disabled={hasError || !lodash.trim(content)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onChange) {
                  onChange(content.split("\n"));
                }
                setOpen(false);
              }}
              size="sm"
            >
              确定
            </Button>
            <Button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                setContent(normalizedValue.join("\n"));
              }}
              size="sm"
            >
              取消
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
