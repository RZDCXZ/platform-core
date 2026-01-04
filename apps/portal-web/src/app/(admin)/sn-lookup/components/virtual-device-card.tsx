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

  const formatBoolean = (value: boolean | undefined) => {
    if (value === undefined) return undefined;
    return value ? "是" : "否";
  };
  return (
    <ContentCard large>
      <Description truncate>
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
              {virtualDevice.chatSettings?.replyLanguage}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="回复速度系数："
            >
              {virtualDevice.chatSettings?.replySpeedFactor}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音控制修改回复参数："
            >
              {formatBoolean(virtualDevice.chatSettings?.autoChangeReplyParams)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="连网搜索开启状态："
            >
              {formatBoolean(
                virtualDevice.chatSettings?.automaticSearchInternet,
              )}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音点播音频："
            >
              {formatBoolean(virtualDevice.chatSettings?.voicePlayAudio)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音点播专辑："
            >
              {formatBoolean(virtualDevice.chatSettings?.voicePlayAlbum)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音切换角色："
            >
              {formatBoolean(virtualDevice.chatSettings?.voiceSwitchCharacter)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音切换聊天主题："
            >
              {formatBoolean(virtualDevice.chatSettings?.voiceSwitchChatTopic)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音控制设备："
            >
              {formatBoolean(virtualDevice.chatSettings?.voiceControlDevice)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="语音自动更新使用者信息："
            >
              {formatBoolean(virtualDevice.chatSettings?.autoUpdateSpeakerInfo)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="使用豆包端到端加速部分回复："
            >
              {formatBoolean(virtualDevice.chatSettings?.useDoubaoRealtime)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="咿呀学语模式："
            >
              {formatBoolean(virtualDevice.chatSettings?.babblingMode)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="聊天模式："
            >
              {getChatMode(virtualDevice)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="播放专辑-音轨："
            >
              {virtualDevice.playlist
                ? `${virtualDevice.playlist.album?.title ?? ""}-${virtualDevice.playlist.audioTrack?.title ?? ""}`
                : undefined}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="自定义唤醒词："
            >
              {virtualDevice.chatSettings?.customWakeUpWords}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="自定义休眠词："
            >
              {virtualDevice.chatSettings?.customSleepWords}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="摇晃开机灵敏度："
            >
              {virtualDevice.chatSettings?.shakeSensitivityLevel}
            </DescriptionItem>
            <hr className="border-border col-span-full my-1 border-t" />
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不生成周报："
            >
              {formatBoolean(
                virtualDevice.privacySettings?.notGenerateWeeklyReport,
              )}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不长期保存聊天记录："
            >
              {formatBoolean(
                virtualDevice.privacySettings?.notLongTermSaveChatHistory,
              )}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不生成称号："
            >
              {formatBoolean(virtualDevice.privacySettings?.notGenerateEpithet)}
            </DescriptionItem>
            <DescriptionItem
              className="h-[56px] w-[240px] flex-wrap content-start items-start gap-6"
              label="不计算评分："
            >
              {formatBoolean(virtualDevice.privacySettings?.notCalculateScores)}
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
