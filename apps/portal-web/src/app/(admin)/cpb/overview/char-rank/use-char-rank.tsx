"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { CharRankResult } from "@/features/daily-dashboard";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { listCharRankAction } from "./action";
import { CharRankSearchSchemaType } from "./schema";

const defaultValues: CharRankSearchSchemaType = {
  series: [],
};

const useHook = () => {
  const [data, setData] = useState<CharRankResult[]>([]);
  const [loading, setLoading] = useState(true);
  const { setValue, getValues, watch } = useForm<CharRankSearchSchemaType>({
    defaultValues,
  });

  const handleSearch = useCallback(async () => {
    const { series } = getValues();
    try {
      setLoading(true);
      const result = await listCharRankAction({
        series:
          series && series.length
            ? series.map((item) => Number(item))
            : undefined,
      });
      if (result.success && result.data) {
        setData(result.data.result);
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

const [useCharRank, CharRankProvider] = createHookedContext(useHook);
export { CharRankProvider, useCharRank };
