"use client";
import {
  Trigger,
  TriggerType,
  TriggerWebsiteSettings,
} from "@/features/trigger";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateFieldDto } from "@repo/ui/data-table";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  createTriggerAction,
  deleteTriggerAction,
  listTriggersAction,
  updateTriggerAction,
} from "../action";
import { editTriggerInfoSchema, EditTriggerInfoSchemaType } from "../schema";
import { useCharacter } from "../use-character";

const useHook = () => {
  const { character } = useCharacter();
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toaster = useToast();
  const createTriggerRef = useRef<HTMLDialogElement>(null);
  const deleteTriggerConfirmRef = useRef<HTMLDialogElement | null>(null);
  const [toBeDelete, setToBeDelete] = useState<Trigger>();
  const [exportVisible, setExportVisible] = useState(false);

  useEffect(() => {
    if (!character) return;
    const fetchTrigger = async () => {
      const { id } = character;
      const { data = [] } = await listTriggersAction(id);
      setTriggers(data);
    };
    fetchTrigger();
  }, [character]);

  const triggerOptions: {
    label: string;
    value: Partial<TriggerType>;
  }[] = [
    { label: "角色", value: "CHARACTER" },
    { label: "角色皮肤", value: "CHARACTER_SKIN" },
    { label: "角色织唛", value: "CHARACTER_AD" },
  ];

  const handleUpdateTrigger = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const trigger = triggers[rowIndex];
    console.log(columnId, value);
    try {
      const response = await updateTriggerAction(trigger.id, {
        [columnId]: value,
        target: character?.id,
      });

      if (response.success) {
        toaster.success("触发器列表已更新");
        const newTrigger = response.data;
        setTriggers((pre) => {
          return pre.map((t) => {
            if (t.id === newTrigger?.id) return newTrigger;
            return t;
          });
        });
      } else if (response.errors && Object.keys(response.errors).length > 0) {
        Object.entries(response.errors).forEach(([_key, value]) => {
          toaster.error(`触发器列表更新失败: ${value}`);
        });
      } else {
        toaster.error("触发器列表更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const {
    control: createControl,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = useForm<EditTriggerInfoSchemaType>({
    resolver: zodResolver(editTriggerInfoSchema),
    defaultValues: {
      description: "",
      key: "",
      type: "CHARACTER",
    },
  });

  const handleCreateTrigger = handleSubmitCreate(async (data) => {
    if (!character) return;
    setIsLoading(true);
    const response = await createTriggerAction({
      ...data,
      target: character?.id,
    });
    if (response.success) {
      toaster.success("触发器创建成功");
      resetCreate();
      createTriggerRef.current?.close();
      setTriggers((pre) => [...pre, response.data as Trigger]);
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

  const showDeleteConfirm = (id: Trigger["id"]) => {
    deleteTriggerConfirmRef.current?.showModal();
    setToBeDelete(triggers.find(({ id: tid }) => tid === id));
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      try {
        const response = await deleteTriggerAction(toBeDelete.id);
        if (response.success) {
          toaster.success("触发器删除成功");
          setTriggers((pre) => pre.filter((t) => t.id !== toBeDelete.id));
        } else {
          toaster.error(response.message || "触发器删除失败");
        }
      } catch (error) {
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
        toaster.success("弹出网页设置已更新");
        const newTrigger = response.data;
        setTriggers((pre) => {
          return pre.map((t) => {
            if (t.id === newTrigger?.id) return newTrigger;
            return t;
          });
        });
      } else {
        toaster.error(response.message || "弹出网页设置更新失败");
      }
    } catch (error) {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    const res = { result: triggers, total: triggers.length };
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
    createControl,
    handleUpdateWebsiteSettingInfo,
    createTriggerRef,
    deleteTriggerConfirmRef,
    toBeDelete,
    handleExport,
    exportVisible,
    setExportVisible,
  };
};

const [useTrigger, TriggerProvider] = createHookedContext(useHook);
export { TriggerProvider, useTrigger };
