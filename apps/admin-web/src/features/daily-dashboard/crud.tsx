import {
  AggregateCharDailyRankRequest,
  AggregateCharRankRequest,
  AggregateDailyTimelineRequest,
  AggregateHourlyTimelineRequest,
  GetCharRankRequest,
  GetCharStatsRequest,
  GetDailyTimelineRequest,
  GetHourlyTimelineRequest,
  GetWeeklyTimelineRequest,
} from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { ListCharDailyRank, ListCharStats, pal } from "src/services";

export const useDailyRank = (req: AggregateCharDailyRankRequest = {}) => {
  const [state, listDailyRank] = useQuery(ListCharDailyRank, req);
  return [state, listDailyRank] as const;
};
export const useCharRankLegacy = (req: AggregateCharRankRequest = {}) => {
  const [state, listCharRank] = useQuery(pal.aggregateCharRank, req);
  return [state, listCharRank] as const;
};
export const useDailyTimelineLegacy = (req: AggregateDailyTimelineRequest = {}) => {
  const [state, listDailyTimeline] = useQuery(pal.aggregateDailyTimeline, req);
  return [state, listDailyTimeline] as const;
};
export const useHourlyTimelineLegacy = (req: AggregateHourlyTimelineRequest = {}) => {
  const [state, listHourlyTimeline] = useQuery(pal.aggregateHourlyTimeline, req);
  return [state, listHourlyTimeline] as const;
};
export const useDailyTimeline = (req: GetDailyTimelineRequest = {}) => {
  const [state, listDailyTimeline] = useQuery(pal.getDailyTimeline, req);
  return [state, listDailyTimeline] as const;
};
export const useWeeklyTimeline = (req: GetWeeklyTimelineRequest = {}) => {
  const [state, listWeeklyTimeline] = useQuery(pal.getWeeklyTimeline, req);
  return [state, listWeeklyTimeline] as const;
};
export const useCharRank = (req: GetCharRankRequest = {}) => {
  const [state, listCharRank] = useQuery(pal.getCharRank, req);
  return [state, listCharRank] as const;
};
export const useCharStats = (req: GetCharStatsRequest = {}) => {
  const [state, listCharStats] = useQuery(ListCharStats, req);
  return [state, listCharStats] as const;
};
export const useHourlyTimelineline = (req: GetHourlyTimelineRequest = {}) => {
  const [state, listHourlyTimelineline] = useQuery(pal.getHourlyTimeline, req);
  return [state, listHourlyTimelineline] as const;
};
