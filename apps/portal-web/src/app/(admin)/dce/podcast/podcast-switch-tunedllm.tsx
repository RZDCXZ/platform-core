import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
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
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 获取所有播客列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      setLoading(true);
      // 调用 action 获取所有播客列表
      let podcasts: PodcastWithAccessPolicy[] = [];
      try {
        const res = await listPodcastsWithAccessPolicies({
          limit: 1000,
          title_like: keywords || undefined,
          tunedLLMName_like: keywords || undefined,
          sort: "-createAt",
        });
        podcasts = (res.data?.result || []).filter(
          (podcast) => Boolean(podcast.tunedLLM && podcast.tunedLLMIdBackup),
        );
      } catch (error) {
        console.error("获取播客列表失败", error);
      }

      const _items = podcasts.map((podcast) => ({
        value: podcast.id,
        label: (
          <>
            {podcast.title}
            {":"}
            <span className="text-foreground/35">
              {podcast.tunedLLM?.name ? podcast.tunedLLM.name : "--"}
            </span>{" "}
            <Repeat size={16} />
            <span className="text-foreground/35">
              {podcast.tunedLLMIdBackup?.name ? (
                <> {podcast.tunedLLMIdBackup.name}</>
              ) : (
                <> --</>
              )}
            </span>
          </>
        ),
      }));
      setItems(_items);
      setLoading(false);
    },
    [],
  );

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
  const handleSearch = (keywords: string) => {
    setLoading(true);
    fetchAllItems(keywords);
  };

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
