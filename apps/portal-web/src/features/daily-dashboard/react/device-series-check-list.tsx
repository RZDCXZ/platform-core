"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CheckboxSearchList } from "@/components/checkbox-list/checkbox-search-list";
import { listDeviceSeries } from "@/features/device-series";

import { OptionType } from "./type";

interface DeviceSeriesCheckListProps {
  value: string[] | string;
  disabled?: boolean; // 是否禁用
  placeholder?: string;
  multiple?: boolean; // 是否多选
  onChange?: (value: string[]) => void;
}

export function DeviceSeriesCheckList({
  value,
  disabled,
  placeholder = "请选择，可多选",
  multiple = true,
  onChange,
}: DeviceSeriesCheckListProps) {
  const [options, setOptions] = useState<OptionType[]>([]);
  const fetchOptions = async () => {
    try {
      const deviceSeriesResp = await listDeviceSeries({ limit: 1000 });
      const deviceSeries = deviceSeriesResp.result;
      setOptions(
        deviceSeries.map((item) => ({
          text: item.seriesName,
          value: String(item.seriesNo),
        })),
      );
    } catch (error) {
      toast.error("设备系列获取失败");
      console.error(error);
    }
  };
  useEffect(() => {
    fetchOptions();
  }, []);
  return (
    <CheckboxSearchList
      label="设备系列"
      options={options}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      multiple={multiple}
      className="w-[280px]"
      onChange={onChange}
    />
  );
}
