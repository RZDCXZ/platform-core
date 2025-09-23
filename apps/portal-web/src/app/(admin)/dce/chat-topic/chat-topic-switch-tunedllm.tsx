import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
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
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);

  /**
   * 获取所有 聊天主题 列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      setLoading(true);
      try {
        const chatTopicData = await listAllChatTopics({
          limit: 1000,
          tunedLLMName_like: keywords || undefined,
          title_like: keywords || undefined,
          sort: "-createAt",
        });
        //去除没有模型或者备用模型的聊天主题
        const ChatTopics: ChatTopic[] = (
          chatTopicData.data?.result || []
        ).filter((chatTopic) =>
          Boolean(chatTopic.tunedLLM && chatTopic.tunedLLMIdBackup),
        );

        setItems(
          ChatTopics.map((chatTopic) => ({
            label: (
              <>
                {chatTopic.title}
                {":"}
                <span className="text-foreground/35">
                  {chatTopic.tunedLLM?.name ? chatTopic.tunedLLM.name : "--"}
                </span>{" "}
                <Repeat size={16} />
                <span className="text-foreground/35">
                  {chatTopic.tunedLLMIdBackup?.name ? (
                    <> {chatTopic.tunedLLMIdBackup.name}</>
                  ) : (
                    <> --</>
                  )}
                </span>
              </>
            ),
            value: chatTopic.id,
          })),
        );
      } catch (error) {
        console.error("获取 聊天主题 列表失败", error);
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
      await chatTopicSwitchModelAction(item.value);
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
