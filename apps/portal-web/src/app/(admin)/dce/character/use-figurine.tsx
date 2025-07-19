"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  listFigurinesAction,
  updateFigurineAction,
  createFigurineAction,
  deleteFigurineAction,
} from "@/app/(admin)/dce/character/action";
import {
  editFigurineInfoSchema,
  listFigurinesQuerySchema,
  type EditFigurineInfoSchemaType,
  type ListFigurineQuerySchemaType,
} from "@/app/(admin)/dce/character/schema";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { type Figurine } from "@/features/figurine";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

const useHook = () => {
  const { character } = useCharacter();
  const [figurines, setFigurines] = useState<Figurine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toaster = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<Figurine>();

  // 搜索表单
  const filterForm = useForm<ListFigurineQuerySchemaType>({
    resolver: zodResolver(listFigurinesQuerySchema),
    defaultValues: {
      name_like: undefined,
    },
  });

  const { handleSubmit, reset: resetSearch } = filterForm;

  const fetchFigurines = async (searchQuery?: ListFigurineQuerySchemaType) => {
    if (!character) return;
    setIsLoading(true);
    try {
      const { id } = character;
      const { data = [] } = await listFigurinesAction({
        characterId: id,
        ...searchQuery,
      });
      setFigurines(data);
    } catch (error) {
      console.error("Error fetching figurines:", error);
      toaster.error("获取小塑像列表失败");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchFigurines({});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- no need depend toaster
  }, [character]);

  const handleSearch = handleSubmit((data) => {
    void fetchFigurines(data);
  });

  const handleUpdateFigurine = async ({
    rowIndex,
    columnId,
    value,
    data,
  }: {
    rowIndex: number;
    columnId?: string;
    value?: unknown;
    data?: Record<string, unknown>;
  }) => {
    setIsLoading(true);
    const figurine = figurines[rowIndex];

    try {
      const response = await updateFigurineAction(figurine.id, {
        ...(columnId && { [columnId]: value }),
        ...data,
        characterId: character?.id,
      });

      if (response.success) {
        const newFigurine = response.data;
        setFigurines((pre) =>
          pre.map((t) => {
            if (t.id === newFigurine?.id) return newFigurine;
            return t;
          }),
        );
      } else if (response.errors && Object.keys(response.errors).length > 0) {
        Object.entries(response.errors).forEach(([_key, _value]) => {
          toaster.error(`小塑像列表更新失败: ${_value}`);
        });
      } else {
        toaster.error("小塑像列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  const createForm = useForm<EditFigurineInfoSchemaType>({
    resolver: zodResolver(editFigurineInfoSchema),
    defaultValues: {
      name: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreateFigurine = handleSubmitCreate(async (data) => {
    if (!character) return;
    setIsLoading(true);
    const response = await createFigurineAction({
      ...data,
      characterId: character.id,
    });
    if (response.success) {
      toaster.success("小塑像创建成功");
      resetCreate();
      setShowCreateModal(false);
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 历史遗留问题
      setFigurines((pre) => [...pre, response.data!]);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof EditFigurineInfoSchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "小塑像创建失败");
    }
    setIsLoading(false);
  });

  const showDeleteConfirm = (id?: Figurine["id"]) => {
    if (id) {
      setToBeDelete(figurines.find(({ id: tid }) => tid === id));
    } else {
      setToBeDelete(undefined);
    }
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      try {
        const response = await deleteFigurineAction(toBeDelete.id);
        if (response.success) {
          toaster.success("小塑像删除成功");
          setFigurines((pre) => pre.filter((t) => t.id !== toBeDelete.id));
          showDeleteConfirm();
        } else {
          toaster.error(response.message || "小塑像删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    figurines,
    handleUpdateFigurine,
    handleCreateFigurine,
    handleDelete,
    isLoading,
    showDeleteConfirm,
    createForm,
    showCreateModal,
    setShowCreateModal,
    toBeDelete,
    filterForm,
    handleSearch,
    resetSearch,
  };
};

const [useFigurine, FigurineProvider] = createHookedContext(useHook);
export { FigurineProvider, useFigurine };
