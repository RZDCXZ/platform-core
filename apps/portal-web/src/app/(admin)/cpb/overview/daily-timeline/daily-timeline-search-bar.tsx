"use client";

import {
  CharacterCheckList,
  ChatTopicCheckList,
  DateRangePicker,
  DeviceSeriesCheckList,
  UserScopeCheckList,
} from "@/features/daily-dashboard/react";

import { useDailyTimeline } from "./use-daily-timeline";

export function DailyTimelineSearchBar() {
  const { watch, handleSearch, setValue } = useDailyTimeline();
  return (
    <form className="flex w-full flex-wrap items-center gap-3 px-4 pb-6">
      <CharacterCheckList
        value={watch("characterId") ?? []}
        onChange={async (value) => {
          setValue("characterId", value[0]);
          await handleSearch();
        }}
      />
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
