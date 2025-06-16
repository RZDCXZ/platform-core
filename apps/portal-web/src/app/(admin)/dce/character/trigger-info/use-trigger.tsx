"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  createTriggerAction,
  deleteTriggerAction,
  listTriggersAction,
  updateTriggerAction,
} from "@/app/(admin)/dce/character/action";
import {
  editTriggerInfoSchema,
  listTriggersQuerySchema,
  type EditTriggerInfoSchemaType,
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

const useHook = ({ wwwEndpoint }: { wwwEndpoint: string }) => {
  const { character } = useCharacter();
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toaster = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<Trigger>();
  const [exportVisible, setExportVisible] = useState(false);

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

  const triggerOptions: {
    label: string;
    value: Partial<TriggerType>;
  }[] = [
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

  const handleUpdateTrigger = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const trigger = triggers[rowIndex];

    try {
      const response = await updateTriggerAction(trigger.id, {
        [columnId]: value,
        target: character?.id,
      });

      if (response.success) {
        const newTrigger = response.data;
        setTriggers((pre) =>
          pre.map((t) => {
            if (t.id === newTrigger?.id) return newTrigger;
            return t;
          }),
        );
      } else if (response.errors && Object.keys(response.errors).length > 0) {
        Object.entries(response.errors).forEach(([_key, _value]) => {
          toaster.error(`触发器列表更新失败: ${_value}`);
        });
      } else {
        toaster.error("触发器列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const createForm = useForm<EditTriggerInfoSchemaType>({
    resolver: zodResolver(editTriggerInfoSchema),
    defaultValues: {
      description: "",
      key: "",
      type: "CHARACTER",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreateTrigger = handleSubmitCreate(async (data) => {
    if (!character) return;
    setIsLoading(true);
    const response = await createTriggerAction({
      ...data,
      target: character.id,
    });
    if (response.success) {
      toaster.success("触发器创建成功");
      resetCreate();
      setShowCreateModal(false);
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 历史遗留问题
      setTriggers((pre) => [...pre, response.data!]);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof EditTriggerInfoSchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "触发器创建失败");
    }
    setIsLoading(false);
  });

  const showDeleteConfirm = (id?: Trigger["id"]) => {
    if (id) {
      setToBeDelete(triggers.find(({ id: tid }) => tid === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      try {
        const response = await deleteTriggerAction(toBeDelete.id);
        if (response.success) {
          toaster.success("触发器删除成功");
          setTriggers((pre) => pre.filter((t) => t.id !== toBeDelete.id));
          showDeleteConfirm();
        } else {
          toaster.error(response.message || "触发器删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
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

  // eslint-disable-next-line @typescript-eslint/require-await -- 历史遗留问题
  const handleExport = async () => {
    const res = {
      result: triggers,
      total: triggers.length,
    };
    return res;
  };

  return {
    triggers,
    triggerOptions,
    handleUpdateTrigger,
    handleCreateTrigger,
    handleDelete,
    isLoading,
    showDeleteConfirm,
    createForm,
    handleUpdateWebsiteSettingInfo,
    showCreateModal,
    setShowCreateModal,
    toBeDelete,
    handleExport,
    exportVisible,
    setExportVisible,
    filterForm,
    handleSearch,
    resetSearch,
    wwwEndpoint,
  };
};

const [useTrigger, TriggerProvider] = createHookedContext(useHook);
export { TriggerProvider, useTrigger };
