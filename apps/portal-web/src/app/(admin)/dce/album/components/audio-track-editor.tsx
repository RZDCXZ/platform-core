"use client";

import { debounce } from "lodash";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { addAlbumTrackAction, removeAlbumTrackAction } from "@/app/(admin)/dce/album/action";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { ControlledInput } from "@/components/forms/input/controlled-input";
import { Spin } from "@/components/loading";
import { SmartTagList } from "@/components/smart-tag-list";
import TextTruncate from "@/components/text-truncate/text-truncate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { listAlbumTracks } from "@/features/album/service";
import { listAudioTrack } from "@/features/audio-track/service";
import type { AudioTrack } from "@/features/audio-track/type";
import { useToast } from "@/hooks/use-toast";

import { InlineAudioPlayer, pauseCurrentAudio } from "./inline-audio-player";

// 空状态组件
const EmptyState = () => (
  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
    暂无数据
  </div>
);

interface AudioTrackEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  albumId: string;
  albumTitle: string;
}

export function AudioTrackEditor({
  open,
  onOpenChange,
  albumId,
  albumTitle,
}: AudioTrackEditorProps) {
  const [albumTracks, setAlbumTracks] = useState<AudioTrack[]>([]);
  const [allTracks, setAllTracks] = useState<AudioTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filteredKeyword, setFilteredKeyword] = useState("");
  const [selectedAlbumTracks, setSelectedAlbumTracks] = useState<Set<string>>(
    new Set(),
  );
  const [selectedAllTracks, setSelectedAllTracks] = useState<Set<string>>(
    new Set(),
  );
  const toaster = useToast();

  // 处理弹窗状态变化
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // 关闭弹窗时暂停音乐
      pauseCurrentAudio();
      setSearchKeyword("");
      setSelectedAlbumTracks(new Set());
      setSelectedAllTracks(new Set());
    }
    onOpenChange(newOpen);
  };

  // 加载专辑内的歌曲
  const loadAlbumTracks = useCallback(async () => {
    if (!albumId) return;
    try {
      const tracks = await listAlbumTracks(albumId, { _limit: 1000 });
      setAlbumTracks(tracks);
    } catch (error) {
      toaster.error("专辑歌曲列表加载失败");
      setAlbumTracks([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [albumId]);

  // 加载所有歌曲（获取全部数据）
  const loadAllTracks = useCallback(async () => {
    try {
      const response = await listAudioTrack({
        limit: 1000,
        sort: "-createAt",
      });
      setAllTracks(response.result);
    } catch (error) {
      toaster.error("歌曲列表加载失败");
      setAllTracks([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, []);

  // 使用 debounce 延迟更新过滤关键词
  const debouncedSetFilteredKeyword = useMemo(
    () =>
      debounce((value: string) => {
        setFilteredKeyword(value);
      }, 300),
    [],
  );

  // 处理搜索输入变化
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchKeyword(value);
      debouncedSetFilteredKeyword(value);
    },
    [debouncedSetFilteredKeyword],
  );

  // 弹窗打开时加载数据
  useEffect(() => {
    if (open && albumId) {
      setLoading(true);
      Promise.all([loadAlbumTracks(), loadAllTracks()])
        .finally(() => {
          setLoading(false);
        });
    } else {
      // 关闭弹窗时清空数据
      setAlbumTracks([]);
      setAllTracks([]);
      setSearchKeyword("");
      setFilteredKeyword("");
      setLoading(false);
    }
  }, [open, albumId, loadAlbumTracks, loadAllTracks]);

  // 过滤掉已在专辑中的歌曲，并根据搜索关键词过滤
  const filteredAllTracks = useMemo(() => {
    const albumTrackIds = new Set(albumTracks.map((t) => t.id));
    let filtered = allTracks.filter((track) => !albumTrackIds.has(track.id));

    // 前端过滤
    if (filteredKeyword) {
      const keyword = filteredKeyword.toLowerCase().trim();
      filtered = filtered.filter((track) => {
        const titleMatch = track.title?.toLowerCase().includes(keyword);
        const artistMatch = track.artist?.toLowerCase().includes(keyword);
        const tagMatch = track.tags?.some((tag) =>
          tag.toLowerCase().includes(keyword),
        );
        return titleMatch || artistMatch || tagMatch;
      });
    }

    return filtered;
  }, [allTracks, albumTracks, filteredKeyword]);

  // 复选框处理函数
  const createTrackCheckHandler = useCallback(
    (setSelectedSet: (updater: (prev: Set<string>) => Set<string>) => void) =>
      (trackId: string, checked: boolean) => {
        setSelectedSet((prev) => {
          const newSelected = new Set(prev);
          if (checked) {
            newSelected.add(trackId);
          } else {
            newSelected.delete(trackId);
          }
          return newSelected;
        });
      },
    [],
  );

  const handleAlbumTrackCheck = useMemo(
    () => createTrackCheckHandler(setSelectedAlbumTracks),
    [createTrackCheckHandler],
  );

  const handleAllTrackCheck = useMemo(
    () => createTrackCheckHandler(setSelectedAllTracks),
    [createTrackCheckHandler],
  );

  // 左侧全选/取消全选
  const handleSelectAllAlbumTracks = (checked: boolean) => {
    if (checked) {
      setSelectedAlbumTracks(new Set(albumTracks.map((t) => t.id)));
    } else {
      setSelectedAlbumTracks(new Set());
    }
  };

  // 右侧全选/取消全选（保留搜索时已选中的项）
  const handleSelectAllTracks = (checked: boolean) => {
    if (checked) {
      // 全选：合并当前可见的 filteredAllTracks 到已选中列表（保留之前选中的）
      setSelectedAllTracks((prev) => {
        const merged = new Set([
          ...Array.from(prev),
          ...filteredAllTracks.map((t) => t.id),
        ]);
        return merged;
      });
    } else {
      // 取消全选：只移除当前可见的 filteredAllTracks（保留不在当前列表中的选中项）
      const currentTrackIds = new Set(filteredAllTracks.map((t) => t.id));
      setSelectedAllTracks((prev) => {
        const prevArray = Array.from(prev);
        const filtered = new Set(
          prevArray.filter((id) => !currentTrackIds.has(id)),
        );
        return filtered;
      });
    }
  };

  // 全选状态计算函数
  const calculateSelectAllState = (
    tracks: AudioTrack[],
    selectedSet: Set<string>,
  ) => {
    if (tracks.length === 0) return false;
    const trackIds = new Set(tracks.map((t) => t.id));
    const selectedCurrentItems = Array.from(selectedSet).filter((id) =>
      trackIds.has(id),
    );
    if (selectedCurrentItems.length === 0) {
      return false;
    } else if (selectedCurrentItems.length === tracks.length) {
      return true;
    } else {
      return "indeterminate";
    }
  };

  const isAllAlbumTracksSelected = useMemo(
    () => calculateSelectAllState(albumTracks, selectedAlbumTracks),
    [albumTracks, selectedAlbumTracks],
  );

  const isAllTracksSelected = useMemo(
    () => calculateSelectAllState(filteredAllTracks, selectedAllTracks),
    [filteredAllTracks, selectedAllTracks],
  );

  // 移动操作逻辑
  const executeMoveOperation = useCallback(
    async (
      selectedSet: Set<string>,
      setSelectedSet: (set: Set<string>) => void,
      action: (albumId: string, trackId: string) => Promise<unknown>,
      operationType: "add" | "remove",
    ) => {
      if (selectedSet.size === 0) return;

      pauseCurrentAudio();

      const successMessage =
        operationType === "add" ? "歌曲添加成功" : "歌曲移除成功";
      const errorMessage =
        operationType === "add" ? "歌曲添加失败" : "歌曲移除失败";

      setLoading(true);
      try {
        const results = await Promise.allSettled(
          Array.from(selectedSet).map((trackId) => action(albumId, trackId)),
        );
        // 判断每个操作是否成功
        const isSuccess = (result: PromiseSettledResult<unknown>) => {
          if (result.status === "rejected") return false;
          const response = result.value as { success?: boolean };
          return response?.success === true;
        };

        const successResults = results.filter(isSuccess);
        const failResults = results.filter((r) => !isSuccess(r));
        const successCount = successResults.length;
        const failCount = failResults.length;

        // 显示结果提示
        if (failCount === 0) {
          toaster.success(successMessage);
        } else if (successCount === 0) {
          toaster.error(errorMessage);
        } else {
          const partialMessage =
            operationType === "add"
              ? `歌曲部分添加成功：${successCount}个成功；${failCount}个失败`
              : "";
          toaster.error(partialMessage);
        }

        setSelectedSet(new Set());
        await loadAlbumTracks();
        await loadAllTracks();
      } catch (error) {
        toaster.error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
    [albumId, loadAlbumTracks, loadAllTracks],
  );

  // 移动到右侧（从专辑中移除）
  const handleMoveToRight = useCallback(async () => {
    await executeMoveOperation(
      selectedAlbumTracks,
      setSelectedAlbumTracks,
      removeAlbumTrackAction,
      "remove",
    );
  }, [selectedAlbumTracks, executeMoveOperation]);

  // 移动到左侧（添加到专辑）
  const handleMoveToLeft = useCallback(async () => {
    await executeMoveOperation(
      selectedAllTracks,
      setSelectedAllTracks,
      addAlbumTrackAction,
      "add",
    );
  }, [selectedAllTracks, executeMoveOperation]);

  const title = `选择音乐以添加到专辑"${albumTitle}"`;

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      classNames={{
        content: "w-[980px]! max-w-[980px]! max-h-[90vh]",
      }}
    >
      <Spin spinning={loading}>
        <div className="flex h-[500px] gap-4">
          {/* 左侧：专辑内歌曲 */}
          <Card className=" w-[320px] p-[4px_8px] gap-0 rounded-xs">
            <div className="mb-2 flex items-center gap-2 h-10">
              <Checkbox
                checked={isAllAlbumTracksSelected}
                onCheckedChange={handleSelectAllAlbumTracks}
              />
              <div className="text-sm font-medium">
                专辑内歌曲 ({albumTracks.length})
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {albumTracks.length === 0 ? (
                <EmptyState />
              ) : (
                <div>
                  {albumTracks.map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center gap-4 py-2 border-b border-foreground/5 hover:bg-accent/50"
                    >
                      <Checkbox
                        checked={selectedAlbumTracks.has(track.id)}
                        onCheckedChange={(checked) =>
                          handleAlbumTrackCheck(track.id, !!checked)
                        }
                      />
                      <TextTruncate text={track.title} lines={1} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* 中间：移动按钮 */}
          <div className="flex flex-col items-center justify-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleMoveToRight}
              disabled={selectedAlbumTracks.size === 0 || loading}
              className="h-9 w-9 rounded-[6px]"
            >
              <ChevronRight size={16} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleMoveToLeft}
              disabled={selectedAllTracks.size === 0 || loading}
              className="h-9 w-9 rounded-[6px]"
            >
              <ChevronLeft size={16} />
            </Button>
          </div>

          {/* 右侧：未入选歌曲 */}
          <Card className=" w-[560px] p-[4px_8px] gap-0 rounded-xs">
            <div className="mb-2 flex items-center gap-4 h-10">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={isAllTracksSelected}
                  onCheckedChange={handleSelectAllTracks}
                />
                <div className="text-sm font-medium">
                  未入选歌曲 ({filteredAllTracks.length})
                </div>
              </div>
              <div className="flex-1">
                <ControlledInput
                  placeholder="请输入歌曲名称/标签/作者名"
                  value={searchKeyword}
                  onChange={handleSearchChange}
                  suffix={
                    !searchKeyword ? (
                      <Search className="h-4 w-4 text-muted-foreground" />
                    ) : undefined
                  }
                  allowClear
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filteredAllTracks.length === 0 ? (
                <EmptyState />
              ) : (
                <div>
                  {filteredAllTracks.map((track) => {
                    const tags = track.tags || [];
                    const tagOptions = tags.map((tag) => ({
                      value: tag,
                      label: tag,
                    }));
                    return (
                      <div
                        key={track.id}
                        className="grid grid-cols-[auto_50px_100px_1fr_90px] gap-4 items-center py-2 border-b border-foreground/5 hover:bg-accent/50"
                      >
                        <Checkbox
                          checked={selectedAllTracks.has(track.id)}
                          onCheckedChange={(checked) =>
                            handleAllTrackCheck(track.id, !!checked)
                          }
                        />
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
            </div>
          </Card>
        </div>
      </Spin>
    </BaseDialog>
  );
}
