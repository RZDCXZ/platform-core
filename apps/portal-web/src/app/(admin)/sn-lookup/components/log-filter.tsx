"use client";

import { ArrowLeftToLine, ArrowRightToLine } from "lucide-react";

import { useLog } from "@/app/(admin)/sn-lookup/use-log";
import { ControlledCombobox } from "@/components/forms/combobox";
import { ControlledDatePicker } from "@/components/forms/date-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DeviceLogType } from "@/features/device-logs";
import { deviceLogTypeUiList } from "@/features/device-logs";

export function LogFilter() {
  const {
    currentTime,
    hasNextPage,
    canPrevPage,
    onPrevPage,
    onNextPage,
    onTypeChange,
    onTimeChange,
    selectedTypes,
  } = useLog();

  return (
    <Card className="min-h-18 flex justify-center rounded-lg px-5">
      <CardContent className="flex-row! p-0! flex items-center justify-between">
        <div className="border-border flex min-h-8 w-full max-w-[320px] items-center gap-2 rounded-lg border-[0.5px] px-3 py-[3px]">
          <label
            className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
            htmlFor="type"
          >
            类别
          </label>
          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
          <div className="w-full">
            <ControlledCombobox
              classNames="border-0 p-0 text-xs"
              multiple
              onChange={(selectedValues) => {
                onTypeChange(selectedValues as DeviceLogType[]);
              }}
              options={deviceLogTypeUiList}
              placeholder="请选择"
              allowClear
              value={selectedTypes}
              searchAble
            />
          </div>
        </div>
        <div className="flex items-center">
          <Button
            className="rounded-lg"
            disabled={!canPrevPage}
            onClick={onPrevPage}
            variant="outline"
            size="sm"
          >
            <ArrowLeftToLine className="size-4" />
            上一页
          </Button>
          <div className="mx-2">
            <ControlledDatePicker
              placeholder="请选择日期"
              allowClear={true}
              showTime={true}
              value={currentTime}
              onChange={onTimeChange}
              classNames={{
                input: "h-[32px] w-[200px]",
              }}
              showIcon
            />
          </div>
          <Button
            className="rounded-lg"
            disabled={!hasNextPage}
            onClick={onNextPage}
            variant="outline"
            size="sm"
          >
            <ArrowRightToLine className="size-4" />
            下一页
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
