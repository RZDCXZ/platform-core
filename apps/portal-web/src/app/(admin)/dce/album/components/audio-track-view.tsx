"use client";

import { useEffect, useState } from "react";

import { BaseDialog } from "@/components/dialog/base-dialog";
import { Spin } from "@/components/loading";
import { SmartTagList } from "@/components/smart-tag-list";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { listAlbumTracks } from "@/features/album/service";
import type { AudioTrack } from "@/features/audio-track/type";
import { useToast } from "@/hooks/use-toast";

import { InlineAudioPlayer, pauseCurrentAudio } from "./inline-audio-player";

interface AudioTrackViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  albumId: string;
  albumTitle: string;
}

export function AudioTrackView({
  open,
  onOpenChange,
  albumId,
  albumTitle,
}: AudioTrackViewProps) {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const toaster = useToast();

  // 处理弹窗状态变化
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // 关闭弹窗时暂停音乐
      pauseCurrentAudio();
    }
    onOpenChange(newOpen);
  };

  useEffect(() => {
    if (open && albumId) {
      setLoading(true);
      listAlbumTracks(albumId, { _limit: 1000 })
        .then((data) => {
          setTracks(data);
        })
        .catch(() => {
          toaster.error("歌曲列表加载失败");
          setTracks([]);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      // 关闭弹窗时清空数据
      setTracks([]);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [open, albumId]);

  const title = loading
    ? `查看专辑"${albumTitle}"的歌曲`
    : `查看专辑"${albumTitle}"的歌曲 (${tracks.length})`;

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      classNames={{
        content:
          "w-[800px]! max-w-[800px]! max-h-[90vh] min-h-[400px] flex flex-col",
        body: "flex flex-col overflow-hidden",
      }}
    >
      {loading ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <Spin spinning={loading} />
        </div>
      ) : tracks.length === 0 ? (
        <div className="text-muted-foreground flex min-h-[400px] items-center justify-center text-sm">
          暂无数据
        </div>
      ) : (
        <div className="flex h-full min-h-0 flex-col">
          {/* 固定表头 */}
          <div className="border-foreground/5 text-foreground/60 grid h-[40px] flex-shrink-0 grid-cols-[48px_200px_142px_136px] items-center gap-4 border-b text-sm font-medium">
            <div className="ml-4">操作</div>
            <div>歌曲名</div>
            <div>标签</div>
            <div>作者</div>
          </div>
          {/* 可滚动内容区域 */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {tracks.map((track) => {
              const tags = track.tags || [];
              const tagOptions = tags.map((tag) => ({
                value: tag,
                label: tag,
              }));
              return (
                <div
                  key={track.id}
                  className="border-foreground/5 grid grid-cols-[48px_200px_142px_136px] items-center gap-4 border-b py-2"
                >
                  <InlineAudioPlayer src={track.url} />
                  <TextTruncate text={track.title} lines={1} />
                  {tagOptions.length > 0 ? (
                    <SmartTagList tags={tagOptions} renderType="tag" />
                  ) : (
                    "--"
                  )}
                  <TextTruncate text={track.artist || "--"} lines={1} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </BaseDialog>
  );
}
