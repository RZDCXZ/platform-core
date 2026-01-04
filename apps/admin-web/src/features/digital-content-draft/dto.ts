import type { DigitalContentDraft as BaseDigitalContentDraft } from "@haivivi/portal-sdk-ts-fetch";

import type { DigitalContentDraft, DigitalContentDraftStatus, DigitalContentDraftType } from "./types";

/**
 * 转换数字内容评审
 * @param digitalContentDraft - 数字内容评审
 * @returns 数字内容评审
 */
export function toDigitalContentDraft(digitalContentDraft: BaseDigitalContentDraft): DigitalContentDraft {
  return {
    status: digitalContentDraft.status,
    type: digitalContentDraft.type,
    title: digitalContentDraft.title,
    url: digitalContentDraft.url,
    annotation: digitalContentDraft.annotation,
    assignTo: digitalContentDraft.assignTo,
    audioTrackMetadata: digitalContentDraft.audioTrackMetadata,
    id: digitalContentDraft.id,
    createAt: digitalContentDraft.createAt,
    updateAt: digitalContentDraft.updateAt,
    createBy: digitalContentDraft.createBy,
    updateBy: digitalContentDraft.updateBy,
  };
}

export const digitalContentDraftTypeUiList = [{ value: "AUDIO_TRACK", text: "音轨" }];

export const toDigitalContentDraftTypeText = (type: DigitalContentDraftType) =>
  digitalContentDraftTypeUiList.find((item) => item.value === type)?.text;

export const digitalContentDraftStatusUiList = [
  { value: "PENDING", text: "待定" },
  { value: "ASSIGNED", text: "未评审" },
  { value: "REJECTED", text: "拒绝入库" },
  { value: "APPROVED", text: "批准入库" },
];

export const digitalContentDraftStatusSearchUiList = [
  ...digitalContentDraftStatusUiList,
  { value: "EMTPY", text: "无状态" },
];

export const toDigitalContentDraftStatusText = (status: DigitalContentDraftStatus) =>
  digitalContentDraftStatusUiList.find((item) => item.value === status)?.text;
