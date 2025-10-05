"use client";

import {
  ChatTopicCheckList,
  DateRangePicker,
  DeviceSeriesCheckList,
  UserScopeCheckList,
} from "@/features/daily-dashboard/react";

import { useCharStats } from "./use-char-stats";

export function CharStatsSearchBar() {
  const { watch, handleSearch, setValue } = useCharStats();
  return (
    <form className="flex w-full flex-wrap items-center gap-3 px-4 pb-6">
      <UserScopeCheckList
        value={watch("userScopes") ?? []}
        onChange={async (value) => {
          setValue("userScopes", value);
          await handleSearch();
        }}
      />
      <ChatTopicCheckList
        value={watch("chatTopicId") ?? []}
        onChange={async (value) => {
          setValue("chatTopicId", value[0]);
          await handleSearch();
        }}
      />
      <DeviceSeriesCheckList
        value={watch("series") ?? []}
        onChange={async (value) => {
          setValue("series", value);
          await handleSearch();
        }}
      />
      <DateRangePicker
        value={{
          start: watch("staticAt.start") ?? null,
          end: watch("staticAt.end") ?? null,
        }}
        onChange={async (value) => {
          setValue("staticAt", value);
          await handleSearch();
        }}
      />
    </form>
  );
}
