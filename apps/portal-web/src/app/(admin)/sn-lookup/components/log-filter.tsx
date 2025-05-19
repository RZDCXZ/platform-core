"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { FormSelect } from "@repo/ui/forms";
import { Bug } from "lucide-react";

import { useLog } from "@/app/(admin)/sn-lookup/use-log";
import { DatePicker } from "@/components/date-picker";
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
    control,
    selectedTypes,
  } = useLog();

  const toaster = useToast();

  return (
    <Card className="mb-6 px-6 py-3">
      <CardContent className="flex !flex-row items-center justify-between !p-0">
        <div className="flex items-center text-sm">
          <div className="w-14">类别：</div>
          <FormSelect
            className="w-[200px] border-0 text-base"
            control={control}
            id="type"
            instanceId="type"
            isMulti
            name="type"
            onChange={(selectedValues) => {
              onTypeChange(selectedValues as DeviceLogType[]);
            }}
            options={deviceLogTypeUiList}
            placeholder="请选择"
            showClear
            size="sm"
            value={selectedTypes}
          />
        </div>
        <div className="flex items-center">
          <Button disabled={!canPrevPage} onClick={onPrevPage} size="sm">
            上一页
          </Button>
          <div className="mx-2">
            <DatePicker
              className="h-[32px] w-[200px]"
              dateFormat="yyyy-MM-dd HH:mm"
              onConfirm={onTimeChange}
              selected={currentTime}
              showIcon
              showTimeSelect
            />
          </div>
          <Button disabled={!hasNextPage} onClick={onNextPage} size="sm">
            下一页
          </Button>

          <Tooltip>
            <TooltipTrigger>
              <Bug
                className="ml-2 size-5 cursor-pointer"
                onClick={() => {
                  copyToClipboard(generateLogUrl());
                  toaster.success("链接已复制到剪贴板");
                }}
              />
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
