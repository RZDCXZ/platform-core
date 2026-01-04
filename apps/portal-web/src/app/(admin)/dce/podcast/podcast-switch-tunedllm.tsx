import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { TextTruncate } from "@/components/text-truncate";
import { type PodcastWithAccessPolicy } from "@/features/podcast";
import { useToast } from "@/hooks/use-toast";

import {
  listPodcastsWithAccessPolicies,
  podcastSwitchTtsModelAction,
} from "./action";

interface PodcastSwitchTunedLLMSProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PodcastSwitchTunedLLMS({
  open,
  onOpenChange,
}: PodcastSwitchTunedLLMSProps) {
  const toaster = useToast();

  const [loading, setLoading] = useState(false);
  const [allPodcasts, setAllPodcasts] = useState<PodcastWithAccessPolicy[]>([]);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 将播客数组转换为BatchCheckboxItem数组
   */
  const mapPodcastsToItems = useCallback(
    (podcasts: PodcastWithAccessPolicy[]): BatchCheckboxItem[] => {
      return podcasts.map((podcast) => ({
        value: podcast.id,
        label: (
          <div className="flex w-full min-w-0 items-center gap-1">
            <div className="max-w-[120px] flex-shrink-0">
              <TextTruncate
                text={podcast.title}
                lines={1}
                className="text-sm"
              />
            </div>
            <span className="flex-shrink-0">:</span>
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={podcast.tunedLLM?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
            <Repeat size={16} className="flex-shrink-0" />
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={podcast.tunedLLMBackup?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
          </div>
        ),
      }));
    },
    [],
  );

  /**
   * 获取所有播客列表
   */
  const fetchAllItems = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await listPodcastsWithAccessPolicies({
        limit: 1000,
        sort: "-createAt",
      });
      const podcasts = (res.data?.result || []).filter((podcast) =>
        Boolean(podcast.tunedLLM && podcast.tunedLLMBackup),
      );

      setAllPodcasts(podcasts);
      setItems(mapPodcastsToItems(podcasts));
    } catch (error) {
      console.error("获取播客列表失败", error);
    }
    setLoading(false);
  }, [mapPodcastsToItems]);

  /**
   * 执行播客的模型切换操作
   * @param item
   * @param index 执行索引
   * @param checkedOptions 当前选中的选项列表
   * @returns
   */
  const handleExecute = async (
    item: BatchCheckboxItem,
    index: number,
    checkedOptions: string[],
  ) => {
    // 仅对当前执行项调用一次，避免重复
    if (checkedOptions.includes(item.value)) {
      await podcastSwitchTtsModelAction(item.value);
    }
  };

  /**
   * 处理搜索操作
   * @param keywords 搜索关键词
   */
  const handleSearch = useCallback(
    (keywords: string) => {
      if (!keywords.trim()) {
        // 如果关键词为空,显示全部数据
        setItems(mapPodcastsToItems(allPodcasts));
        return;
      }

      // 本地过滤:在播客标题、当前模型名称中搜索
      const filtered = allPodcasts.filter((podcast) => {
        const titleMatch = podcast.title
          ?.toLowerCase()
          .includes(keywords.toLowerCase());
        const tunedLLMMatch = podcast.tunedLLM?.name
          ?.toLowerCase()
          .includes(keywords.toLowerCase());

        return titleMatch || tunedLLMMatch;
      });

      setItems(mapPodcastsToItems(filtered));
    },
    [allPodcasts, mapPodcastsToItems],
  );

  /**
   * 初次加载时，获取数据
   */
  useEffect(() => {
    if (open) {
      fetchAllItems();
    }
  }, [fetchAllItems, open]);

  return (
    <BatchCheckbox
      open={open}
      onCancel={() => {
        onOpenChange(false);
      }}
      onCompleted={() => {
        toaster.success("模型切换成功");
        onOpenChange(false);
      }}
      title="选择播客以切换模型"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      canCheckAll={true}
      placeholder="请输入播客标题/当前模型名"
    />
  );
}
