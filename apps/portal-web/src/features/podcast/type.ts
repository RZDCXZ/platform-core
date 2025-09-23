import { Label } from "@/features/label";

import { AccessPolicyListResult } from "../access-policy";
import { TunedLLM } from "../character";

export interface DateTimeRange {
  start: string;
  end: string;
}

export interface listPodcastQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  description?: string;
  description_like?: string;
  id?: Array<string>;
  openTime?: DateTimeRange;
  status?: string;
  title?: string;
  title_like?: string;
  tunedLLMName_like?: string;
  labelIds?: string[];
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  virtualDeviceCount_gt?: number;
  virtualDeviceCount_gte?: number;
  virtualDeviceCount_lt?: number;
  virtualDeviceCount_lte?: number;
}

export interface Asset {
  mimeType?: string;
  url?: string;
  settings?: string;
}

export interface MediaAssets {
  image?: Asset;
  mp4?: Asset;
  riv?: Asset;
  gif?: Asset;
}

export interface PodcastMediaAssets {
  /**
   * 封面图
   */
  cover?: MediaAssets;
}

export interface PodcastSetting {
  openTime?: DateTimeRange;
}

export interface Podcast {
  title: string;
  description?: string;
  mediaAssets?: PodcastMediaAssets;
  settings?: PodcastSetting;
  prompt?: string;
  virtualDeviceCount?: number;
  labels?: Label[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  tunedLLM?: TunedLLM;
  tunedLLMIdBackup?: TunedLLM;
}

export interface PodcastWithAccessPolicy extends Podcast {
  accessPolicies?: AccessPolicyListResult[];
}

export interface CreatePodcastDto {
  title: string;
  description?: string;
  mediaAssets?: PodcastMediaAssets;
  settings?: PodcastSetting;
  prompt?: string;
  virtualDeviceCount?: number;
  tunedLLMId?: string;
  tunedLLMIdBackupId?: string;
  labelIds?: string[];
}

export interface UpdatePodcastDto {
  title?: string;
  description?: string;
  mediaAssets?: PodcastMediaAssets;
  settings?: PodcastSetting;
  prompt?: string;
  virtualDeviceCount?: number;
  tunedLLMId?: string;
  tunedLLMIdBackupId?: string | null;
  labelIds?: string[];
}
