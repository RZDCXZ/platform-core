"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  listTriggersAction,
  updateTriggerAction,
} from "@/app/(admin)/dce/character/action";
import {
  listTriggersQuerySchema,
  type ListTriggersQuerySchemaType,
} from "@/app/(admin)/dce/character/schema";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { type UpdateFieldDto } from "@/components/data-table";
import {
  type Trigger,
  type TriggerType,
  type TriggerWebsiteSettings,
} from "@/features/trigger";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";

const useHook = ({ wwwEndpoint }: { wwwEndpoint: string }) => {
  const { character } = useCharacter();
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toaster = useToast();
  const [exportVisible, setExportVisible] = useState(false);

  const triggerOptions: { label: string; value: TriggerType }[] = [
    {
      label: "角色",
      value: "CHARACTER",
    },
    {
      label: "角色皮肤",
      value: "CHARACTER_SKIN",
    },
    {
      label: "角色织唛",
      value: "CHARACTER_AD",
    },
  ];

  // 搜索表单
  const filterForm = useForm<ListTriggersQuerySchemaType>({
    resolver: zodResolver(listTriggersQuerySchema),
    defaultValues: {
      key: undefined,
    },
  });

  const { handleSubmit, reset: resetSearch } = filterForm;

  const fetchTriggers = async (searchQuery?: ListTriggersQuerySchemaType) => {
    if (!character) return;
    setIsLoading(true);
    try {
      const { id } = character;
      const { data = [] } = await listTriggersAction(id, searchQuery);
      setTriggers(data);
    } catch (error) {
      console.error("Error fetching triggers:", error);
      toaster.error("获取触发器列表失败");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchTriggers({});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [character]);

  const handleSearch = handleSubmit((data) => {
    void fetchTriggers(data);
  });

  const handleUpdateTrigger = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const trigger = triggers[rowIndex];

    const response = await callActionWithIntercept(
      () =>
        updateTriggerAction(trigger.id, {
          [columnId]: value,
          target: character?.id,
        }),
      { toast: toaster },
    );

    setIsLoading(false);

    if (!response) return;

    if (response.success) {
      const newTrigger = response.data;
      setTriggers((pre) =>
        pre.map((t) => {
          if (t.id === newTrigger?.id) return newTrigger;
          return t;
        }),
      );
      toaster.success("触发器列表更新成功");
    } else if (response.errors && Object.keys(response.errors).length > 0) {
      Object.entries(response.errors).forEach(([_key, _value]) => {
        toaster.error(`触发器列表更新失败: ${_value}`);
      });
    } else {
      toaster.error("触发器列表更新失败");
    }
  };

  const handleUpdateWebsiteSettingInfo = async ({
    id,
    setting,
  }: {
    id: Trigger["id"];
    setting: TriggerWebsiteSettings;
  }) => {
    setIsLoading(true);
    try {
      const response = await updateTriggerAction(id, {
        websiteSettings: setting,
      });
      if (response.success) {
        const newTrigger = response.data;
        setTriggers((pre) =>
          pre.map((t) => {
            if (t.id === newTrigger?.id) return newTrigger;
            return t;
          }),
        );
      } else {
        toaster.error(response.message || "弹出网页设置更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    const res = {
      result: triggers,
      total: triggers.length,
    };
    return res;
  };

  return {
    triggers,
    handleUpdateTrigger,
    isLoading,
    handleUpdateWebsiteSettingInfo,
    handleExport,
    exportVisible,
    setExportVisible,
    filterForm,
    handleSearch,
    resetSearch,
    wwwEndpoint,
    triggerOptions,
    setTriggers,
  };
};

const [useTrigger, TriggerProvider] = createHookedContext(useHook);
export { TriggerProvider, useTrigger };
