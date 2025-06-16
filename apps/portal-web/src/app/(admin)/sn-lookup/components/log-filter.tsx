"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import {
  Copy,
  ArrowLeftToLine,
  ArrowRightToLine,
  CalendarFold,
} from "lucide-react";

import { useLog } from "@/app/(admin)/sn-lookup/use-log";
import { DatePicker } from "@/components/date-picker";
import { ControlledSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { DeviceLogType } from "@/features/device-logs";
import { deviceLogTypeUiList } from "@/features/device-logs";
import { useToast } from "@/hooks/use-toast";

export function LogFilter() {
  const {
    currentTime,
    hasNextPage,
    canPrevPage,
    onPrevPage,
    onNextPage,
    onTypeChange,
    onTimeChange,
    generateLogUrl,
    selectedTypes,
  } = useLog();

  const toaster = useToast();

  return (
    <Card className="h-18 flex justify-center rounded-lg px-5">
      <CardContent className="flex-row! p-0! flex items-center justify-between">
        <div className="border-border flex w-full max-w-[320px] items-start gap-2 rounded-lg border-[0.5px] px-3 py-[7px]">
          <label
            className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]"
            htmlFor="type"
          >
            类别
          </label>
          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
          <div className="w-full">
            <ControlledSelect
              className="border-0 text-base"
              classNames={searchFormSelectClassNames}
              id="type"
              instanceId="type"
              isMulti
              name="type"
              onChange={(selectedValues) => {
                onTypeChange(selectedValues as DeviceLogType[]);
              }}
              options={deviceLogTypeUiList}
              placeholder="请选择"
              allowClear
              value={selectedTypes}
              maxTagCount={2}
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
            <DatePicker
              icon={<CalendarFold className="size-4" />}
              className="h-[32px] w-[200px]"
              dateFormat="yyyy-MM-dd HH:mm"
              onConfirm={onTimeChange}
              selected={currentTime}
              showIcon
              showTimeSelect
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

          <Tooltip>
            <TooltipTrigger className="flex items-center">
              <Button
                className="ml-3 rounded-lg"
                size="sm"
                onClick={() => {
                  copyToClipboard(generateLogUrl());
                  toaster.success("链接已复制到剪贴板");
                }}
              >
                <Copy className="size-4" />
                复制
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>复制内容并发送给工程师检查</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </CardContent>
    </Card>
  );
}
