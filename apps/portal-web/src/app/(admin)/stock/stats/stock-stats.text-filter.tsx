"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { PlusIcon, XIcon, FilterIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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
            "border-border flex h-8 cursor-pointer flex-nowrap items-center justify-between gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs",
          )}
        >
          <div
            className="flex flex-nowrap items-center justify-between gap-2 text-xs"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
          >
            <div>{label}</div>
            {normalizedValue.length > 0 && (
              <Badge color="primary" className="h-5 rounded-[100px]">
                {normalizedValue.length}
              </Badge>
            )}
            <span className="bg-foreground/20 h-4.5 inline-block w-[0.5px]" />
          </div>
          {normalizedValue.length > 0 ? (
            <XIcon
              onClick={() => {
                onChange?.([]);
                setContent(normalizedValue.join("\n"));
              }}
              className="text-foreground"
              size={14}
            />
          ) : (
            <PlusIcon
              onClick={(e) => {
                e.stopPropagation();
                setOpen(true);
              }}
              className="text-foreground"
              size={14}
            />
          )}
        </div>
      </SheetTrigger>
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[460px] rounded-none">
        <div className="flex h-full flex-col text-sm">
          <SheetHeader className="border-border border-b !p-0 !py-4">
            <SheetTitle className="!text-foreground/80 pl-4">
              {`筛选: ${label}`}
            </SheetTitle>
          </SheetHeader>
          <div className="grow overflow-y-auto pl-4">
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

          <div className="border-border flex flex-none justify-end gap-4 border-t px-5 py-3">
            <Button
              color="primary"
              className="rounded-lg"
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
              <FilterIcon size={14} />
              筛选
            </Button>
            <Button
              variant="outline"
              className="rounded-lg"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                setContent(normalizedValue.join("\n"));
              }}
              size="sm"
            >
              <XIcon size={14} />
              取消
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
