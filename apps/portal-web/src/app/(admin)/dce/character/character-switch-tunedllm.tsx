import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { Character } from "@/features/character/types";
import { useToast } from "@/hooks/use-toast";

import { characterSwitchModelAction, listAllCharacters } from "./action";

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
   * 获取所有角色列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      setLoading(true);
      try {
        const characterData = await listAllCharacters({
          limit: 1000,
          tunedLLMName_like: keywords || undefined,
          name_like: keywords || undefined,
          sort: "-createAt",
        });
        //去除没有模型或者备用模型的角色
        const Characters: Character[] = (
          characterData.data?.result || []
        ).filter((character) =>
          Boolean(character.tunedLLM && character.tunedLLMIdBackup),
        );

        setItems(
          Characters.map((character) => ({
            label: (
              <>
                {character.name}
                {":"}
                <span className="text-foreground/35">
                  {character.tunedLLM?.name ? character.tunedLLM.name : "--"}
                </span>{" "}
                <Repeat size={16} />
                <span className="text-foreground/35">
                  {character.tunedLLMIdBackup?.name ? (
                    <> {character.tunedLLMIdBackup.name}</>
                  ) : (
                    <> --</>
                  )}
                </span>
              </>
            ),
            value: character.id,
          })),
        );
      } catch (error) {
        console.error("获取 角色 列表失败", error);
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
      await characterSwitchModelAction(item.value);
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
      title="选择角色以切换模型"
      placeholder="请输入角色名/当前模型名"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      canCheckAll={true}
    />
  );
}
