import type { ChatTopic, ListChatTopicQuery } from "@/features/chat-topics";

export interface ShelfItem {
  accessPolicyId: string;
  value: string;
}

export interface ChatTopicWithExpandInfo extends ChatTopic {
  shelfToScopes: ShelfItem[]; // 已上架于 APP
  shelfToDeviceSeries: ShelfItem[]; // 已上架于设备系列
  shelfToCharacters: ShelfItem[]; // 已上架于角色
  canShelf: boolean;
}

export interface ListChatTopicsExpandQuery extends ListChatTopicQuery {
  searchShelfToScopes?: string[];
  searchShelfToDeviceSeries?: string[];
  searchShelfToCharacters?: string[];
}
