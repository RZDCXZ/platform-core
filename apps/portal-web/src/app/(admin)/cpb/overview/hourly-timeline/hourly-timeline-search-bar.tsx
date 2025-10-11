"use client";

import {
  ChatTopicCheckList,
  DeviceSeriesCheckList,
  HourlyTimelineDatePicker,
  UserScopeCheckList,
} from "@/features/daily-dashboard/react";

import { useHourlyTimeline } from "./use-hourly-timeline";

export function HourlyTimelineSearchBar() {
  const { watch, handleSearch, setValue } = useHourlyTimeline();

  const handleDateRangeChange = async (range: {
    start: Date | null;
    end: Date | null;
  }) => {
    setValue("staticAt", range);
    await handleSearch();
  };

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
      <HourlyTimelineDatePicker
        value={{
          start: watch("staticAt.start") ?? null,
          end: watch("staticAt.end") ?? null,
        }}
        onChange={handleDateRangeChange}
      />
    </form>
  );
}
