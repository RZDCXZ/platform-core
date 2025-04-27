import { MediaAssets } from "../character";

export type H201TriggerWebsite = {
  avatar?: MediaAssets;
  signature?: MediaAssets;
  audioUrl?: string;
  buyLink?: string;
};

export type TriggerWebsiteSettings = {
  h201?: H201TriggerWebsite;
  redirectTo?: string;
};

export type TriggerType =
  | "CHARACTER_SKIN"
  | "CHARACTER_AD"
  | "CHARACTER"
  | "ALBUM"
  | "CHAT_TOPIC";

export type Trigger = {
  id: string;
  type: TriggerType;
  key: string;
  target: string;
  description?: string;
  websiteSettings?: TriggerWebsiteSettings;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
};

export type ListTriggersQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  description_like?: string;
  id?: Array<string>;
  key?: string;
  target?: string;
  type?: Array<TriggerType>;
};

export type CreateTriggerDto = {
  type: TriggerType;
  key: string;
  target: string;
  description?: string;
  websiteSettings?: TriggerWebsiteSettings;
};

export type UpdateTriggerDto = Partial<CreateTriggerDto>;

export interface TriggerTypeUiItem {
  value: TriggerType;
  text: string;
}
