"use client";
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 遗留问题  */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 遗留问题  */
/* eslint-disable @typescript-eslint/no-explicit-any -- 遗留问题 */
import React, { useEffect, useMemo, useState } from "react";

import { lodash } from "@repo/ts-utils/lodash";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { Checkbox } from "@repo/ui/checkbox";
import { Drawer } from "@repo/ui/drawer";
import { cn } from "@repo/ui/helpers";
import { XIcon } from "@repo/ui/icons";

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
  const normalizedValue = useMemo(() => {
    return lodash.isArray(value) ? value : [value];
  }, [value]);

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
    <Drawer
      className="!w-fit"
      end
      onClickOverlay={() => {
        setCheckedOptions(normalizedValue);
        setOpen(false);
      }}
      open={open}
      side={
        <div className="flex flex-col h-full bg-white p-4 w-96 text-[14px]">
          <div className="flex-none font-semibold  ">{`筛选: ${label}`}</div>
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
          <div className="flex-grow overflow-y-scroll">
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

          <div className="flex justify-end items-center gap-4 text-[16px] pt-4">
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
      }
      sideClassName="z-[50]"
    >
      <div
        className={cn(
          "py-2 px-4 h-10 text-[14px] rounded-lg whitespace-nowrap cursor-pointer flex flex-nowrap justify-between items-center gap-2",
          {
            "bg-[#2962FF26]": normalizedValue.length > 0,
            "bg-[#0000000D]": normalizedValue.length === 0,
          },
        )}
      >
        <div
          className="flex justify-between items-center gap-4 flex-nowrap text-[14px]"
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
            shape="circle"
            size="xs"
          >
            <XIcon className="text-secondary" size={24} />
          </Button>
        )}
      </div>
    </Drawer>
  );
}
