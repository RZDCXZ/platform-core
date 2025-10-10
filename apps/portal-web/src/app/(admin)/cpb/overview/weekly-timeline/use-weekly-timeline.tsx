"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import dayjs from "@/dayjs-config";
import { WeeklyTimeline, getWeeklyTimeline } from "@/features/daily-dashboard";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { WeeklyTimelineSearchSchemaType } from "./schema";

const defaultValues: WeeklyTimelineSearchSchemaType = {
  characterId: undefined,
  chatTopicId: undefined,
  series: [],
  userScopes: [],
  staticAt: {
    start: dayjs().subtract(4, "week").startOf("week").toDate(),
    end: dayjs().endOf("day").toDate(),
  },
};

const useHook = () => {
  const [data, setData] = useState<WeeklyTimeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportVisible, setExportVisible] = useState(false);
  const { setValue, getValues, watch } = useForm<
    WeeklyTimelineSearchSchemaType
  >({
    defaultValues,
  });

  const handleSearch = useCallback(async () => {
    const { series, staticAt, ...rest } = getValues();
    try {
      setLoading(true);
      const result = await getWeeklyTimeline({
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
  };
};

const [
  useWeeklyTimeline,
  WeeklyTimelineProvider
] = createHookedContext(useHook);
export { WeeklyTimelineProvider, useWeeklyTimeline };
