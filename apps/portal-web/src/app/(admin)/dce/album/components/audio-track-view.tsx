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
}

export function AudioTrackView({
  open,
  onOpenChange,
  albumId,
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
      listAlbumTracks(albumId, { _limit: 1000 }).then((data) => {
        setTracks(data);
      }).catch(() => {
        toaster.error("歌曲列表加载失败");
        setTracks([]);
      }).finally(() => {
        setLoading(false);
      });
    } else {
      // 关闭弹窗时清空数据
      setTracks([]);
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [open, albumId]);

  const title = loading ? "专辑内歌曲" : `专辑内歌曲 (${tracks.length})`;

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      classNames={{
        content: "w-[800px]! max-w-[800px]! max-h-[90vh] min-h-[400px] overflow-y-auto",
      }}
    >
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <Spin spinning={loading} />
        </div>
      ) : tracks.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px] text-muted-foreground text-sm">
          暂无数据
        </div>
      ) : (
        <div>
          {tracks.map((track) => {
            const tags = track.tags || [];
            const tagOptions = tags.map((tag) => ({
              value: tag,
              label: tag,
            }));
            return (
              <div
                key={track.id}
                className="grid grid-cols-[50px_232px_1fr_90px] gap-4 items-center py-2 border-b border-foreground/5"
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
      )}
    </BaseDialog>
  );
}

