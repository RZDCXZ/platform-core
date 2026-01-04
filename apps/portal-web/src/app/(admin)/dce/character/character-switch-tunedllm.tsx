import { Repeat } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { TextTruncate } from "@/components/text-truncate";
import { Character } from "@/features/character/types";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";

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
  const [allCharacters, setAllCharacters] = useState<Character[]>([]);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);
  const [hasInterceptedError, setHasInterceptedError] = useState(false);

  /**
   * 将角色数组转换为BatchCheckboxItem数组
   */
  const mapCharactersToItems = useCallback(
    (characters: Character[]): BatchCheckboxItem[] => {
      return characters.map((character) => ({
        label: (
          <div className="flex w-full min-w-0 items-center gap-1">
            <div className="max-w-[120px] flex-shrink-0">
              <TextTruncate
                text={character.name}
                lines={1}
                className="text-sm"
              />
            </div>
            <span className="flex-shrink-0">:</span>
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={character.tunedLLM?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
            <Repeat size={16} className="flex-shrink-0" />
            <div className="text-foreground/35 max-w-[100px]">
              <TextTruncate
                text={character.tunedLLMBackup?.name || "--"}
                lines={1}
                className="text-sm"
              />
            </div>
          </div>
        ),
        value: character.id,
      }));
    },
    [],
  );

  /**
   * 获取所有角色列表
   */
  const fetchAllItems = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const characterData = await listAllCharacters({
        limit: 1000,
        sort: "-createAt",
      });
      //去除没有模型或者备用模型的角色
      const characters: Character[] = (characterData.data?.result || []).filter(
        (character) => Boolean(character.tunedLLM && character.tunedLLMBackup),
      );

      setAllCharacters(characters);
      setItems(mapCharactersToItems(characters));
    } catch (error) {
      console.error("获取 角色 列表失败", error);
    }
    setLoading(false);
  }, [mapCharactersToItems]);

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
      const response = await callActionWithIntercept(
        () => characterSwitchModelAction(item.value),
        { toast: toaster },
      );
      if (!response) {
        setHasInterceptedError(true);
        throw new Error("INTERCEPTED");
      }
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
        setItems(mapCharactersToItems(allCharacters));
        return;
      }

      // 本地过滤:在角色名称、当前模型名称中搜索
      const filtered = allCharacters.filter((character) => {
        const nameMatch = character.name
          ?.toLowerCase()
          .includes(keywords.toLowerCase());
        const tunedLLMMatch = character.tunedLLM?.name
          ?.toLowerCase()
          .includes(keywords.toLowerCase());

        return nameMatch || tunedLLMMatch;
      });

      setItems(mapCharactersToItems(filtered));
    },
    [allCharacters, mapCharactersToItems],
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
        setHasInterceptedError(false);
        onOpenChange(false);
      }}
      onCompleted={() => {
        if (!hasInterceptedError) {
          toaster.success("切换模型成功");
        }
        setHasInterceptedError(false);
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
