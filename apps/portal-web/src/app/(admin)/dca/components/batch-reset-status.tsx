import { useCallback, useEffect, useState } from "react";

import {
  listDigitalContentDraftsAction,
  updateDigitalContentDraftAction,
} from "@/app/(admin)/dca/action";
import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { useToast } from "@/hooks/use-toast";

interface CharacterSwitchTunedLLMProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CharacterSwitchTunedLLM({
  open,
  onOpenChange,
}: CharacterSwitchTunedLLMProps) {
  const toaster = useToast();

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 获取所有数字内容列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      setLoading(true);
      try {
        const digitalContentDraftData = await listDigitalContentDraftsAction({
          limit: 1000,
          title_like: keywords || undefined,
          status: ["STORED"],
          sort: "-createAt",
        });

        setItems(
          (digitalContentDraftData.data?.result ?? []).map(
            (digitalContentDraft) => ({
              label: digitalContentDraft.title,
              value: digitalContentDraft.id,
            }),
          ),
        );
      } catch (error) {
        console.error("获取 数字内容 列表失败", error);
      }
      setLoading(false);
    },
    [],
  );

  /**
   * 执行重置操作
   * @param item 执行项
   * @param checkedOptions 当前选中的选项列表
   * @returns
   */
  const handleExecute = async (
    item: BatchCheckboxItem,
    index: number,
    checkedOptions: string[],
  ) => {
    if (checkedOptions.includes(item.value)) {
      //资源的状态变更为无状态，评审人清空，标签清空。
      await updateDigitalContentDraftAction(item.value, {
        status: null,
        tags: null,
        assignTo: null,
      });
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
        toaster.success("重置状态成功");
        onOpenChange(false);
      }}
      title="批量重置"
      placeholder="搜索数字内容名称"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      canCheckAll={true}
    />
  );
}
