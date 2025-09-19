import { type MediaAssets } from "@/features/character";

export interface H200TriggerWebsite {
  character?: MediaAssets;
  signature?: MediaAssets;
  audioUrl?: string;
  buyLink?: string;
}

export type TriggerWebsiteType = "H200" | "REDIRECT";

export interface TriggerWebsiteSettings {
  type: TriggerWebsiteType;
  h200?: H200TriggerWebsite;
  redirectTo?: string;
}

export interface TriggerPrompts {
  hello?: string;
}

export type TriggerType =
  | "CHARACTER_SKIN"
  | "CHARACTER_AD"
  | "CHARACTER"
  | "ALBUM"
  | "CHAT_TOPIC";

export interface Trigger {
  id: string;
  name?: string;
  type: TriggerType;
  key: string;
  target: string;
  description?: string;
  websiteSettings?: TriggerWebsiteSettings;
  triggerPrompts?: TriggerPrompts;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListTriggersQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  description_like?: string;
  id?: string[];
  key?: string;
  target?: string;
  type?: TriggerType[];
}

export interface CreateTriggerDto {
  name?: string;
  type: TriggerType;
  key: string;
  target: string;
  description?: string;
  websiteSettings?: TriggerWebsiteSettings;
  triggerPrompts?: TriggerPrompts;
}

export type UpdateTriggerDto = Partial<CreateTriggerDto>;

export interface TriggerTypeUiItem {
  value: TriggerType;
  text: string;
}
