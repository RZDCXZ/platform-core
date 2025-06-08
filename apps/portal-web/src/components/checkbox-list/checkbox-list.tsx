"use client";
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 遗留问题  */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 遗留问题  */
/* eslint-disable @typescript-eslint/no-explicit-any -- 遗留问题 */

import { lodash } from "@repo/ts-utils/lodash";
import { XIcon, PlusIcon, FilterIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// CheckboxListProps 支持泛型
interface CheckboxListProps {
  onChange?: (value: string[]) => void;
  value?: string[] | string;
  label: string;
  options?: any[]; // 支持传入的选项
  labelProp?: string; // 动态支持选项的标签字段
  valueProp?: string; // 动态支持选项的值字段
}

export function CheckboxList({
  label,
  value = [],
  onChange,
  options = [],
  labelProp = "text",
  valueProp = "value",
}: CheckboxListProps) {
  const normalizedValue = useMemo(
    () => (lodash.isArray(value) ? value : [value]),
    [value],
  );

  const [open, setOpen] = useState(false);
  const [checkedOptions, setCheckedOptions] =
    useState<string[]>(normalizedValue);

  const onCheckAllChange = (checked: boolean) => {
    setCheckedOptions(checked ? lodash.map(options, valueProp) : []);
  };

  useEffect(() => {
    setCheckedOptions(normalizedValue);
  }, [normalizedValue]);

  return (
    <Sheet
      open={open}
      onOpenChange={() => {
        setCheckedOptions(normalizedValue);
        setOpen(false);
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
            {/* <span className="text-foreground/20">|</span> */}
            <span className="bg-foreground/20 h-4.5 inline-block w-[0.5px]" />
          </div>
          {normalizedValue.length > 0 ? (
            <XIcon
              onClick={() => {
                onChange?.([]);
                setCheckedOptions([]);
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
          <div className="flex flex-nowrap items-center gap-2 px-4 pb-6 pt-5">
            <Checkbox
              className="!ring-0"
              checked={
                checkedOptions.length > 0 &&
                checkedOptions.length < options.length
                  ? "indeterminate"
                  : checkedOptions.length === options.length
              }
              color="primary"
              onCheckedChange={onCheckAllChange}
            />
            全选
          </div>
          <div className="h-full grow overflow-y-auto px-4">
            <div className="flex flex-col gap-6">
              {options.map((item) => (
                <div
                  className="flex flex-nowrap items-center gap-2"
                  key={item[valueProp]}
                >
                  <Checkbox
                    checked={
                      checkedOptions.findIndex(
                        (val) => String(val) === String(item[valueProp]),
                      ) >= 0
                    }
                    color="primary"
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setCheckedOptions([
                          ...checkedOptions,
                          String(item[valueProp]),
                        ]);
                      } else {
                        setCheckedOptions(
                          checkedOptions.filter(
                            (val) => String(val) !== String(item[valueProp]),
                          ),
                        );
                      }
                    }}
                  />
                  {item[labelProp]}
                </div>
              ))}
            </div>
          </div>

          <div className="border-border flex flex-none justify-end gap-4 border-t px-5 py-3">
            <Button
              className="rounded-lg"
              color="primary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onChange?.(checkedOptions);
                setOpen(false);
              }}
              size="sm"
            >
              <FilterIcon size={14} />
              筛选
            </Button>
            <Button
              className="rounded-lg"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCheckedOptions(normalizedValue);
                setOpen(false);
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
