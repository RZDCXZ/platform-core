"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import dayjs from "@/dayjs-config";
import { createHookedContext } from "@/hooks/create-hooked-context";

import {
  CharStatsWithCharacter,
  getCharStatsWithCharacterAction,
} from "./action";
import { CharStatsSearchSchemaType } from "./schema";

const defaultValues: CharStatsSearchSchemaType = {
  chatTopicId: undefined,
  series: [],
  userScopes: [],
  staticAt: {
    start: dayjs().subtract(30, "day").startOf("day").toDate(),
    end: dayjs().startOf("day").toDate(),
  },
};

const useHook = () => {
  const [data, setData] = useState<CharStatsWithCharacter[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportVisible, setExportVisible] = useState(false);
  const { setValue, getValues, watch } = useForm<CharStatsSearchSchemaType>({
    defaultValues,
  });

  const handleSearch = useCallback(async () => {
    const { series, staticAt, ...rest } = getValues();
    const startTime = Date.now();
    console.warn("开始请求数据:", dayjs().format("YYYY-MM-DD HH:mm:ss"));
    try {
      setLoading(true);
      const result = await getCharStatsWithCharacterAction({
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
      if (result.success && result.data) {
        setData(result.data);
        const endTime = Date.now();
        console.warn(
          "数据请求完成:",
          dayjs().format("YYYY-MM-DD HH:mm:ss"),
          `耗时: ${endTime - startTime}ms`,
          result.data,
        );
      } else {
        const endTime = Date.now();
        console.error(
          "加载数据失败:",
          result.message,
          `耗时: ${endTime - startTime}ms`,
        );
      }
    } catch (error) {
      const endTime = Date.now();
      console.error("加载数据失败:", error, `耗时: ${endTime - startTime}ms`);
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

const [useCharStats, CharStatsProvider] = createHookedContext(useHook);
export { CharStatsProvider, useCharStats };
