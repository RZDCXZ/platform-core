import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { type Voice } from "@/features/voice";
import { useToast } from "@/hooks/use-toast";

import { listAllVoices, voiceSwitchTtsModelAction } from "./action";

interface VoiceSwitchTtsModelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VoiceSwitchTtsModel({
  open,
  onOpenChange,
}: VoiceSwitchTtsModelProps) {
  const toaster = useToast();

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 获取所有 声音 列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      setLoading(true);
      try {
        const voiceData = await listAllVoices({
          limit: 1000,
          ttsModelName_like: keywords || undefined,
          name_like: keywords || undefined,
          sort: "-createAt",
        });
        //去除没有模型或者备用模型的声音
        const voices: Voice[] = (voiceData.data?.result || []).filter((voice) =>
          Boolean(voice.ttsModel && voice.ttsModelIdBackup),
        );

        setItems(
          voices.map((voice) => ({
            label: (
              <>
                {voice.name}
                {":"}
                <span className="text-foreground/35">
                  {voice.ttsModel?.name ? voice.ttsModel.name : "--"}
                </span>{" "}
                <Repeat size={16} />
                <span className="text-foreground/35">
                  {voice.ttsModelIdBackup?.name ? (
                    <> {voice.ttsModelIdBackup.name}</>
                  ) : (
                    <> --</>
                  )}
                </span>
              </>
            ),
            value: voice.id,
          })),
        );
      } catch (error) {
        console.error("获取 声音 列表失败", error);
      }
      setLoading(false);
    },
    [],
  );

  /**
   * 执行切换模型操作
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
      await voiceSwitchTtsModelAction(item.value);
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
        toaster.success("切换模型成功");
        onOpenChange(false);
      }}
      title="选择声音以切换模型"
      placeholder="请输入声音名/当前模型名"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      canCheckAll={true}
    />
  );
}
