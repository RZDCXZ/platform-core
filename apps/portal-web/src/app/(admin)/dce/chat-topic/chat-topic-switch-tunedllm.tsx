import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { TextTruncate } from "@/components/text-truncate";
import { ChatTopic } from "@/features/chat-topics/types";
import { useToast } from "@/hooks/use-toast";

import { listAllChatTopics, chatTopicSwitchModelAction } from "./action";

interface ChatTopicSwitchTunedLLMProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChatTopicSwitchTunedLLM({
  open,
  onOpenChange,
}: ChatTopicSwitchTunedLLMProps) {
  const toaster = useToast();

  const [loading, setLoading] = useState(false);
  const [allChatTopics, setAllChatTopics] = useState<ChatTopic[]>([]);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 将聊天主题数组转换为BatchCheckboxItem数组
   */
  const mapChatTopicsToItems = useCallback(
    (chatTopics: ChatTopic[]): BatchCheckboxItem[] => {
      return chatTopics.map((chatTopic) => ({
        label: (
          <div className="flex w-full min-w-0 items-center gap-1">
            <div className="max-w-[120px] flex-shrink-0">
              <TextTruncate
                text={chatTopic.title}
                lines={1}
                className="text-sm"
              />
            </div>
            <span className="flex-shrink-0">:</span>
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={chatTopic.tunedLLM?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
            <Repeat size={16} className="flex-shrink-0" />
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={chatTopic.tunedLLMBackup?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
          </div>
        ),
        value: chatTopic.id,
      }));
    },
    [],
  );

  /**
   * 获取所有聊天主题列表
   */
  const fetchAllItems = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const chatTopicData = await listAllChatTopics({
        limit: 1000,
        sort: "-createAt",
      });
      //去除没有模型或者备用模型的聊天主题
      const chatTopics: ChatTopic[] = (chatTopicData.data?.result || []).filter(
        (chatTopic) => Boolean(chatTopic.tunedLLM && chatTopic.tunedLLMBackup),
      );

      setAllChatTopics(chatTopics);
      setItems(mapChatTopicsToItems(chatTopics));
    } catch (error) {
      console.error("获取 聊天主题 列表失败", error);
    }
    setLoading(false);
  }, [mapChatTopicsToItems]);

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
      await chatTopicSwitchModelAction(item.value);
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
        setItems(mapChatTopicsToItems(allChatTopics));
        return;
      }

      // 本地过滤:在聊天主题标题、当前模型名称中搜索
      const filtered = allChatTopics.filter((chatTopic) => {
        const titleMatch = chatTopic.title
          ?.toLowerCase()
          .includes(keywords.toLowerCase());
        const tunedLLMMatch = chatTopic.tunedLLM?.name
          ?.toLowerCase()
          .includes(keywords.toLowerCase());

        return titleMatch || tunedLLMMatch;
      });

      setItems(mapChatTopicsToItems(filtered));
    },
    [allChatTopics, mapChatTopicsToItems],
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
      title="选择聊天主题以切换模型"
      placeholder="请输入聊天主题名/当前模型名"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      canCheckAll={true}
    />
  );
}
