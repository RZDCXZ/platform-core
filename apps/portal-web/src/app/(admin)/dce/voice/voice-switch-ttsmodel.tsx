import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { TextTruncate } from "@/components/text-truncate";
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
  const [allVoices, setAllVoices] = useState<Voice[]>([]);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 将声音数组转换为BatchCheckboxItem数组
   */
  const mapVoicesToItems = useCallback(
    (voices: Voice[]): BatchCheckboxItem[] => {
      return voices.map((voice) => ({
        label: (
          <div className="flex w-full min-w-0 items-center gap-1">
            <div className="max-w-[120px] flex-shrink-0">
              <TextTruncate text={voice.name} lines={1} className="text-sm" />
            </div>
            <span className="flex-shrink-0">:</span>
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={voice.ttsModel?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
            <Repeat size={16} className="flex-shrink-0" />
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={voice.ttsModelBackup?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
          </div>
        ),
        value: voice.id,
      }));
    },
    [],
  );

  /**
   * 获取所有声音列表
   */
  const fetchAllItems = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const voiceData = await listAllVoices({
        limit: 1000,
        sort: "-createAt",
      });
      //去除没有模型或者备用模型的声音
      const voices: Voice[] = (voiceData.data?.result || []).filter((voice) =>
        Boolean(voice.ttsModel && voice.ttsModelBackup),
      );

      setAllVoices(voices);
      setItems(mapVoicesToItems(voices));
    } catch (error) {
      console.error("获取 声音 列表失败", error);
    }
    setLoading(false);
  }, [mapVoicesToItems]);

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
  const handleSearch = useCallback(
    (keywords: string) => {
      if (!keywords.trim()) {
        // 如果关键词为空,显示全部数据
        setItems(mapVoicesToItems(allVoices));
        return;
      }

      // 本地过滤:在声音名称、当前模型名称中搜索
      const filtered = allVoices.filter((voice) => {
        const nameMatch = voice.name
          ?.toLowerCase()
          .includes(keywords.toLowerCase());
        const ttsModelMatch = voice.ttsModel?.name
          ?.toLowerCase()
          .includes(keywords.toLowerCase());

        return nameMatch || ttsModelMatch;
      });

      setItems(mapVoicesToItems(filtered));
    },
    [allVoices, mapVoicesToItems],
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
