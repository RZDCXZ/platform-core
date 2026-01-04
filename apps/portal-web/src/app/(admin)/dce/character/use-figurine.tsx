"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  listFigurinesAction,
  updateFigurineAction,
} from "@/app/(admin)/dce/character/action";
import {
  listFigurinesQuerySchema,
  type ListFigurineQuerySchemaType,
} from "@/app/(admin)/dce/character/schema";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { type Figurine } from "@/features/figurine";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";

const useHook = () => {
  const { character } = useCharacter();
  const [figurines, setFigurines] = useState<Figurine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const toaster = useToast();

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

    const response = await callActionWithIntercept(
      () =>
        updateFigurineAction(figurine.id, {
          ...(columnId && { [columnId]: value }),
          ...data,
          characterId: character?.id,
        }),
      { toast: toaster },
    );

    setIsLoading(false);

    if (!response) return;

    if (response.success) {
      const newFigurine = response.data;
      setFigurines((pre) =>
        pre.map((t) => {
          if (t.id === newFigurine?.id) return newFigurine;
          return t;
        }),
      );
      toaster.success("小塑像列表更新成功");
    } else if (response.errors && Object.keys(response.errors).length > 0) {
      Object.entries(response.errors).forEach(([_key, _value]) => {
        toaster.error(`小塑像列表更新失败: ${_value}`);
      });
    } else {
      toaster.error("小塑像列表更新失败");
    }
  };

  return {
    figurines,
    handleUpdateFigurine,
    isLoading,
    filterForm,
    handleSearch,
    resetSearch,
    setFigurines,
  };
};

const [useFigurine, FigurineProvider] = createHookedContext(useHook);
export { FigurineProvider, useFigurine };
