'use client';

import { useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import type { UpdateFieldDto } from '@repo/ui/data-table';
import { useForm } from 'react-hook-form';

import { updateWarehouseById } from '@/app/(admin)/partner-profile/user-mgt/action';
import type { Warehouse } from '@/features/partner';
import { createHookedContext } from '@/hooks/create-hooked-context';
import { useToast } from '@/hooks/use-toast';

import type { WdtWarehouseEditSchemaType } from './schema';
import { wdtWarehouseEditSchema } from './schema';

export interface ListWarehouse extends Warehouse {
  id: string;
}
interface HookProp {
  warehouseList: ListWarehouse[];
  id: string;
}
const useHook = ({ warehouseList, id }: HookProp) => {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListWarehouse>();
  const deleteConfirmationRef = useRef<HTMLDialogElement | null>(null);
  const createRef = useRef<HTMLDialogElement | null>(null);

  const { control, handleSubmit, setError, reset } =
    useForm<WdtWarehouseEditSchemaType>({
      resolver: zodResolver(wdtWarehouseEditSchema),
      defaultValues: {
        type: '',
        name: '',
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof WdtWarehouseEditSchemaType, { message: value });
    });
  };

  const handleCreateWarehouse = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: [...warehouseList, { ...data }],
      },
    };
    const response = await updateWarehouseById(id, transformedData);
    if (response.success) {
      toaster.success('仓库管理列表创建成功');
      createRef.current?.close();
      reset();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || '仓库管理列表创建失败');
    }
    setIsLoading(false);
  });

  const handleUpdateWarehouse = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const warehouseToUpdate = warehouseList[rowIndex];
    // 创建一个新的仓库对象，其中 columnId 的值被更新为 value
    const updatedWarehouse = {
      ...warehouseToUpdate,
      [columnId]: value,
    };

    // 创建一个新的 warehouseList 数组，其中包含更新后的仓库对象
    const updatedWarehouseList = warehouseList.map((warehouse, index) =>
      index === rowIndex ? updatedWarehouse : warehouse,
    );
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        warehouse: updatedWarehouseList,
      },
    };
    try {
      const response = await updateWarehouseById(id, transformedData);
      if (response.success) {
        toaster.success('仓库管理列表已更新');
      } else {
        toaster.error(response.message || '仓库管理列表更新失败');
      }
    } catch (error) {
      toaster.error('更新失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirmation = (warehouseId: ListWarehouse['id']) => {
    deleteConfirmationRef.current?.showModal();
    setToBeDelete(warehouseList.find(({ id: cid }) => cid === warehouseId));
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          warehouse: warehouseList.filter(
            ({ id: warehouseId }) => warehouseId !== toBeDelete.id,
          ),
        },
      };
      try {
        const response = await updateWarehouseById(id, transformedData);
        if (response.success) {
          toaster.success('仓库管理列表删除成功');
        } else {
          toaster.error(response.message || '仓库管理列表删除失败');
        }
      } catch (error) {
        toaster.error('删除失败，请重试');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    handleUpdateWarehouse,
    handleDelete,
    showDeleteConfirmation,
    deleteConfirmationRef,
    toBeDelete,
    isLoading,
    warehouseList,
    handleCreateWarehouse,
    control,
    createRef,
  };
};
const [useEditPortalWarehouseList, EditPortalWarehouseListProvider] =
  createHookedContext(useHook);

export { EditPortalWarehouseListProvider, useEditPortalWarehouseList };
