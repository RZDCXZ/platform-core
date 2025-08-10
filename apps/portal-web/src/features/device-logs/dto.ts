import type { DeviceLogSource } from "@haivivi/pal-sdk-ts-fetch";

export interface ListDeviceLogsByTimelineQuery {
  limit?: number;
  sort?: "-createAt" | "createAt";
  achievementIds?: string[];
  achievementProgressIds?: string[];
  achievementTypeIds?: string[];
  characterIds?: string[];
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  deviceSeries?: number[];
  gearIds?: string[];
  id?: string[];
  moderation_exists?: boolean;
  "moderation.flagged"?: boolean;
  reportIds?: string[];
  source?: DeviceLogSource;
  type?: string[];
  userId?: string;
  userIds?: string[];
  userScope?: string;
  virtualDeviceIds?: string[];
  withTranslation?: boolean;
  withUserInfo?: boolean;
}
