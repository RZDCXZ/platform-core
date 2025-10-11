"use client";

import { DeviceSeriesCheckList } from "@/features/daily-dashboard/react";

import { useCharRank } from "./use-char-rank";

export function CharRankSearchBar() {
  const { watch, handleSearch, setValue } = useCharRank();
  return (
    <form className="flex w-full flex-wrap items-center gap-3 px-4 pb-6">
      <DeviceSeriesCheckList
        value={watch("series") ?? []}
        onChange={async (value) => {
          setValue("series", value);
          await handleSearch();
        }}
      />
    </form>
  );
}
