"use client";

import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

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
    end: dayjs().subtract(1, "day").endOf("day").toDate(),
  },
};

const useHook = () => {
  const [data, setData] = useState<CharStatsWithCharacter[]>([]);
  const [loading, setLoading] = useState(true);
  const { setValue, getValues, watch } = useForm<CharStatsSearchSchemaType>({
    defaultValues,
  });

  const handleSearch = useCallback(async () => {
    const { series, staticAt, ...rest } = getValues();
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
      } else {
        console.error("加载数据失败:", result.message);
      }
    } catch (error) {
      console.error("加载数据失败:", error);
    } finally {
      setLoading(false);
    }
  }, [getValues]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  return {
    data,
    loading,
    watch,
    getValues,
    setValue,
    handleSearch,
  };
};

const [useCharStats, CharStatsProvider] = createHookedContext(useHook);
export { CharStatsProvider, useCharStats };
