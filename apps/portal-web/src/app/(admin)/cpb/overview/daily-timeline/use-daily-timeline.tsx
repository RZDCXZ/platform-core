"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import dayjs from "@/dayjs-config";
import { DailyTimeline, getDailyTimeline } from "@/features/daily-dashboard";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { DailyTimelineSearchSchemaType } from "./schema";

const defaultValues: DailyTimelineSearchSchemaType = {
  characterId: undefined,
  chatTopicId: undefined,
  series: [],
  userScopes: [],
  staticAt: {
    start: dayjs().subtract(30, "day").startOf("day").toDate(),
    end: dayjs().startOf("day").toDate(),
  },
};

const useHook = () => {
  const [data, setData] = useState<DailyTimeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportVisible, setExportVisible] = useState(false);
  const { setValue, getValues, watch } = useForm<DailyTimelineSearchSchemaType>(
    {
      defaultValues,
    },
  );

  const handleSearch = useCallback(async () => {
    const { series, staticAt, ...rest } = getValues();
    try {
      setLoading(true);
      const result = await getDailyTimeline({
        ...rest,
        startTime: staticAt?.start
          ? dayjs(staticAt?.start).format("YYYY-MM-DD")
          : undefined,
        endTime: staticAt?.end
          ? dayjs(staticAt?.end).format("YYYY-MM-DD")
          : undefined,
        timezone: dayjs.tz.guess(),
        series:
          series && series.length
            ? series.map((item) => Number(item))
            : undefined,
      });
      setData(result);
    } catch (error) {
      console.error("加载数据失败:", error);
    } finally {
      setLoading(false);
    }
  }, [getValues]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const handleExport = async () => {
    const res = {
      result: data,
      total: data.length,
    };
    return res;
  };

  const handleCloseExport = () => {
    setExportVisible(false);
  };

  return {
    data,
    loading,
    watch,
    getValues,
    setValue,
    handleSearch,
    exportVisible,
    setExportVisible,
    handleExport,
    handleCloseExport,
  };
};

const [useDailyTimeline, DailyTimelineProvider] = createHookedContext(useHook);
export { DailyTimelineProvider, useDailyTimeline };
