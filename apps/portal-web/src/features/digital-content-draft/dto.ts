import { type AudioTrack } from "@/features/audio-track/type";
import { type User } from "@/features/user";

import type {
  DigitalContentDraft,
  DigitalContentDraftStatus,
  DigitalContentDraftType,
} from "./types";
import type { DigitalContentDraft as BaseDigitalContentDraft } from "@haivivi/portal-sdk-ts-fetch";

export function toDigitalContentDraft(
  digitalContentDraft: BaseDigitalContentDraft,
  assignToUser?: User,
  audioTrack?: AudioTrack,
): DigitalContentDraft {
  return {
    status: digitalContentDraft.status as DigitalContentDraftStatus,
    type: digitalContentDraft.type,
    title: digitalContentDraft.title,
    url: digitalContentDraft.url,
    annotation: digitalContentDraft.annotation,
    assignTo: digitalContentDraft.assignTo,
    assignToUser,
    audioTrackMetadata: digitalContentDraft.audioTrackMetadata,
    audioTrack,
    tags: digitalContentDraft.tags,
    id: digitalContentDraft.id,
    createAt: digitalContentDraft.createAt,
    updateAt: digitalContentDraft.updateAt,
    createBy: digitalContentDraft.createBy,
    updateBy: digitalContentDraft.updateBy,
  };
}

export const digitalContentDraftTypeUiList = [
  { value: "AUDIO_TRACK", text: "音轨" },
];

export const toDigitalContentDraftTypeText = (type: DigitalContentDraftType) =>
  digitalContentDraftTypeUiList.find((item) => item.value === type)?.text;

export const digitalContentDraftStatusUiList = [
  { value: "PENDING", text: "待定" },
  { value: "ASSIGNED", text: "未评审" },
  { value: "REJECTED", text: "拒绝入库" },
  { value: "APPROVED", text: "批准入库" },
  { value: "STORED", text: "已入库" },
];
export const digitalContentDraftStatusSearchUiList = [
  ...digitalContentDraftStatusUiList,
  { value: "EMTPY", text: "无状态" },
];

export const toDigitalContentDraftStatusText = (
  status: DigitalContentDraftStatus,
) =>
  digitalContentDraftStatusUiList.find((item) => item.value === status)?.text;

export enum DigitalContentDraftDefaultStatus {
  PENDING = "PENDING",
  ASSIGNED = "ASSIGNED",
}
export enum DigitalContentDraftAllDefaultStatus {
  EMTPY = "EMTPY",
}
