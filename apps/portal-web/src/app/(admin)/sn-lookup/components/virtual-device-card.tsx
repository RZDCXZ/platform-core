"use client";

import { PackageOpen } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import type { VirtualDeviceWithChar } from "@/features/virtual-devices";

import { ContentCard } from "./content.card";

function VirtualDeviceCard({
  virtualDevice,
}: {
  virtualDevice: VirtualDeviceWithChar | undefined;
}) {
  const getChatMode = (virtualDevice: VirtualDeviceWithChar) => {
    if (virtualDevice.podId) {
      return "泡泡屋";
    }
    if (virtualDevice.podcastId) {
      return "主题泡泡屋";
    }
    if (virtualDevice.chatTopicId) {
      return "主题聊天";
    }
    return "聊天";
  };
  return (
    <ContentCard large>
      <Description>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="虚拟设备参数信息"
        />
        {virtualDevice ? (
          <DescriptionContent className="grid grid-cols-4 gap-6 p-4">
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="回复使用语言："
            >
              {virtualDevice.chatSettings?.replyLanguage || "--"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="回复速度系数："
            >
              {virtualDevice.chatSettings?.replySpeedFactor || "--"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音控制修改回复参数："
            >
              {virtualDevice.chatSettings?.autoChangeReplyParams === undefined
                ? "--"
                : virtualDevice.chatSettings?.autoChangeReplyParams
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="连网搜索开启状态："
            >
              {virtualDevice.chatSettings?.automaticSearchInternet === undefined
                ? "--"
                : virtualDevice.chatSettings?.automaticSearchInternet
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音点播音频："
            >
              {virtualDevice.chatSettings?.voicePlayAudio === undefined
                ? "--"
                : virtualDevice.chatSettings?.voicePlayAudio
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音点播专辑："
            >
              {virtualDevice.chatSettings?.voicePlayAlbum === undefined
                ? "--"
                : virtualDevice.chatSettings?.voicePlayAlbum
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音切换角色："
            >
              {virtualDevice.chatSettings?.voiceSwitchCharacter === undefined
                ? "--"
                : virtualDevice.chatSettings?.voiceSwitchCharacter
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音切换聊天主题："
            >
              {virtualDevice.chatSettings?.voiceSwitchChatTopic === undefined
                ? "--"
                : virtualDevice.chatSettings?.voiceSwitchChatTopic
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音控制设备："
            >
              {virtualDevice.chatSettings?.voiceControlDevice === undefined
                ? "--"
                : virtualDevice.chatSettings?.voiceControlDevice
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音自动更新使用者信息："
            >
              {virtualDevice.chatSettings?.autoUpdateSpeakerInfo === undefined
                ? "--"
                : virtualDevice.chatSettings?.autoUpdateSpeakerInfo
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="使用豆包端到端加速部分回复："
            >
              {virtualDevice.chatSettings?.useDoubaoRealtime === undefined
                ? "--"
                : virtualDevice.chatSettings?.useDoubaoRealtime
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="咿呀学语模式："
            >
              {virtualDevice.chatSettings?.babblingMode === undefined
                ? "--"
                : virtualDevice.chatSettings?.babblingMode
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="聊天模式："
            >
              {getChatMode(virtualDevice)}
            </DescriptionItem>
            <hr className="border-border col-span-full my-1 border-t" />
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不生成周报："
            >
              {virtualDevice.privacySettings?.notGenerateWeeklyReport ===
              undefined
                ? "--"
                : virtualDevice.privacySettings?.notGenerateWeeklyReport
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不长期保存聊天记录："
            >
              {virtualDevice.privacySettings?.notLongTermSaveChatHistory ===
              undefined
                ? "--"
                : virtualDevice.privacySettings?.notLongTermSaveChatHistory
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不生成称号："
            >
              {virtualDevice.privacySettings?.notGenerateEpithet === undefined
                ? "--"
                : virtualDevice.privacySettings?.notGenerateEpithet
                  ? "是"
                  : "否"}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不计算评分："
            >
              {virtualDevice.privacySettings?.notCalculateScores === undefined
                ? "--"
                : virtualDevice.privacySettings?.notCalculateScores
                  ? "是"
                  : "否"}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { VirtualDeviceCard };
