"use client";
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 遗留问题  */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 遗留问题  */
/* eslint-disable @typescript-eslint/no-explicit-any -- 遗留问题 */

import { lodash } from "@repo/ts-utils/lodash";
import { Checkbox } from "@repo/ui/checkbox";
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

  const onCheckAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCheckedOptions(e.target.checked ? lodash.map(options, valueProp) : []);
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
            "flex h-10 cursor-pointer flex-nowrap items-center justify-between gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-[14px]",
            {
              "bg-[#2962FF26]": normalizedValue.length > 0,
              "bg-[#0000000D]": normalizedValue.length === 0,
            },
          )}
        >
          <div
            className="flex flex-nowrap items-center justify-between gap-4 text-[14px]"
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
                setCheckedOptions([]);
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
          <div className="flex flex-nowrap items-center gap-2 pb-2 pt-4">
            <Checkbox
              checked={checkedOptions.length === options.length}
              color="primary"
              indeterminate={
                checkedOptions.length > 0 &&
                checkedOptions.length < options.length
              }
              onChange={onCheckAllChange}
              size="xs"
            />
            全选
          </div>
          <div className="grow overflow-y-scroll">
            <div className="flex flex-col gap-2">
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
                    onChange={(e) => {
                      const checked = e.target.checked;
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
                    size="xs"
                  />
                  {item[labelProp]}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 text-[16px]">
            <Button
              color="primary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onChange?.(checkedOptions);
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
                setCheckedOptions(normalizedValue);
                setOpen(false);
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
