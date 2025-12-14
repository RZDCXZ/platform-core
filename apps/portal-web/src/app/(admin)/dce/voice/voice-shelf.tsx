import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { AccessPolicyListResult } from "@/features/access-policy";
import { Character } from "@/features/character";
import { type Voice } from "@/features/voice";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import {
  createVoiceAccessPolicyForCharacterAction,
  deleteVoiceAccessPolicyAction,
  fetchAllAccessPolicyByVoiceAction,
  fetchAllCharactersAction,
} from "./action";

interface VoiceShelfProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  voice?: Voice;
}

export function VoiceShelf({ open, onOpenChange, voice }: VoiceShelfProps) {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dce.shelf],
  });
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);
  const [policies, setPolicies] = useState<AccessPolicyListResult[]>([]);

  /**
   * 获取所有 角色 列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      if (!voice) {
        return;
      }
      setLoading(true);
      // 调用 action 获取所有 角色 列表
      let characters: Character[] = [];
      try {
        const res = await fetchAllCharactersAction(keywords);
        characters = res.data?.result || [];
      } catch (error) {
        console.error("获取 角色 列表失败", error);
      }

      // 获取该角色在所有 角色 下的访问策略
      let policies: AccessPolicyListResult[] = [];
      try {
        const res = await fetchAllAccessPolicyByVoiceAction(voice.id);
        policies = res.data?.result || [];
        setPolicies(policies);
      } catch (error) {
        console.error("获取访问策略失败", error);
      }
      const _items = characters.map((character) => ({
        value: character.id,
        label: character.name,
        checked:
          policies.findIndex((policy) => policy.scope === character.id) !== -1,
      }));
      setItems(_items);
      setLoading(false);
    },
    [voice],
  );

  /**
   * 执行访问策略的创建或删除操作
   * @param item 执行项，即 scope
   * @param index 执行索引
   * @param checkedOptions 当前选中的选项列表
   * @returns
   */
  const handleExecute = async (
    item: BatchCheckboxItem,
    index: number,
    checkedOptions: string[],
  ) => {
    if (!voice) {
      return;
    }
    const hasAccessPolicy = items.find(
      (i) => i.value === item.value && i.checked,
    );
    if (checkedOptions.includes(item.value) && !hasAccessPolicy) {
      // 创建访问策略
      await createVoiceAccessPolicyForCharacterAction(
        voice.id,
        item.value,
        dayjs().unix() - index / 1000,
      );
    }
    if (!checkedOptions.includes(item.value) && hasAccessPolicy) {
      // 删除访问策略
      const policy = policies.find((p) => p.scope === item.value);
      if (policy && policy.id) {
        await deleteVoiceAccessPolicyAction(policy.id);
      }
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
        toaster.success("声音上架成功");
        onOpenChange(false);
      }}
      title="上架于角色"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      readOnly={!canShelf}
      canCheckAll={true}
    />
  );
}
