import dayjs from "dayjs";
import { useCallback, useEffect, useState } from "react";

import { BatchCheckbox, BatchCheckboxItem } from "@/components/batch-executor";
import { AccessPolicyListResult } from "@/features/access-policy";
import { type Character } from "@/features/character";
import { Namespace } from "@/features/namespace";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import {
  createCharacterAccessPolicyForScopeAction,
  deleteCharacterAccessPolicyAction,
  fetchAllAccessPolicyByCharacterAction,
  fetchAllScopesAction,
} from "./action";

interface CharacterShelfProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  character: Character | undefined;
}

export function CharacterShelf({
  open,
  onOpenChange,
  character,
}: CharacterShelfProps) {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dce.shelf],
  });
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<BatchCheckboxItem[]>([]);
  const [policies, setPolicies] = useState<AccessPolicyListResult[]>([]);
  const [hasInterceptedError, setHasInterceptedError] = useState(false);

  /**
   * 获取所有 Scope 列表
   * @param keywords 搜索关键词
   * @returns Promise<void>
   */
  const fetchAllItems = useCallback(
    async (keywords?: string): Promise<void> => {
      if (!character) {
        return;
      }
      setLoading(true);
      // 调用 action 获取所有 Scope 列表
      let scopes: Namespace[] = [];
      try {
        const res = await fetchAllScopesAction(keywords);
        scopes = res.data || [];
      } catch (error) {
        console.error("获取 Scope 列表失败", error);
      }

      // 获取该角色在所有 Scope 下的访问策略
      let policies: AccessPolicyListResult[] = [];
      try {
        const res = await fetchAllAccessPolicyByCharacterAction(character.id);
        policies = res.data?.result || [];
        setPolicies(policies);
      } catch (error) {
        console.error("获取访问策略失败", error);
      }
      const _items = scopes.map((scope) => ({
        value: scope.key,
        label: scope.name,
        checked:
          policies.findIndex((policy) => policy.scope === scope.key) !== -1,
      }));
      setItems(_items);
      setLoading(false);
    },
    [character],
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
    if (!character) {
      return;
    }
    const hasAccessPolicy = items.find(
      (i) => i.value === item.value && i.checked,
    );
    if (checkedOptions.includes(item.value) && !hasAccessPolicy) {
      // 创建访问策略
      const response = await callActionWithIntercept(
        () =>
          createCharacterAccessPolicyForScopeAction(
            character.id,
            item.value,
            dayjs().unix() - index / 1000,
          ),
        { toast: toaster },
      );
      if (!response) {
        setHasInterceptedError(true);
        throw new Error("INTERCEPTED");
      }
    }
    if (!checkedOptions.includes(item.value) && hasAccessPolicy) {
      // 删除访问策略
      const policy = policies.find((p) => p.scope === item.value);
      if (policy && policy.id) {
        const response = await callActionWithIntercept(
          () => deleteCharacterAccessPolicyAction(policy.id!),
          { toast: toaster },
        );
        if (!response) {
          setHasInterceptedError(true);
          throw new Error("INTERCEPTED");
        }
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
        setHasInterceptedError(false);
        onOpenChange(false);
      }}
      onCompleted={() => {
        if (!hasInterceptedError) {
          toaster.success("角色上架成功");
        }
        setHasInterceptedError(false);
        onOpenChange(false);
      }}
      title="上架于 APP"
      items={items}
      execute={handleExecute}
      loading={loading}
      onSearch={handleSearch}
      readOnly={!canShelf}
      canCheckAll={false}
    />
  );
}
