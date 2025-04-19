'use client';

import { useState, useRef } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import type { UpdateFieldDto } from '@repo/ui/data-table';
import { useForm } from 'react-hook-form';

import { updateStoreById } from '@/app/(admin)/partner-profile/user-mgt/action';
import type { Store } from '@/features/partner';
import { createHookedContext } from '@/hooks/create-hooked-context';
import { useToast } from '@/hooks/use-toast';

import type { WdtStoreEditSchemaType } from './schema';
import { wdtStoreEditSchema } from './schema';

export interface ListStore extends Store {
  id: string;
}
export interface Reseller {
  value: string;
  label: string;
}
interface HookProp {
  storeList: ListStore[];
  resellers: Reseller[];
  id: string;
}

const useHook = ({ storeList, resellers, id }: HookProp) => {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [toBeDelete, setToBeDelete] = useState<ListStore>();
  const deleteConfirmationRef = useRef<HTMLDialogElement | null>(null);
  const createRef = useRef<HTMLDialogElement | null>(null);

  const { control, handleSubmit, setError, reset } =
    useForm<WdtStoreEditSchemaType>({
      resolver: zodResolver(wdtStoreEditSchema),
      defaultValues: {
        name: '',
        reseller: '',
        outboundType: '',
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof WdtStoreEditSchemaType, { message: value });
    });
  };

  const handleCreateStore = handleSubmit(async (data) => {
    setIsLoading(true);
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        store: [...storeList, { ...data }],
      },
    };
    const response = await updateStoreById(id, transformedData);
    if (response.success) {
      toaster.success('店铺管理列表创建成功');
      createRef.current?.close();
      reset();
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || '店铺管理列表创建失败');
    }
    setIsLoading(false);
  });

  const handleUpdateStore = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    setIsLoading(true);
    const storeToUpdate = storeList[rowIndex];
    const updatedStore = {
      ...storeToUpdate,
      [columnId]: value,
    };
    const updatedStoreList = storeList.map((store, index) =>
      index === rowIndex ? updatedStore : store,
    );
    const transformedData = {
      syncConfigWdtWeiWaiXuLie: {
        store: updatedStoreList,
      },
    };
    try {
      const response = await updateStoreById(id, transformedData);
      if (response.success) {
        toaster.success('店铺管理列表已更新');
      } else {
        toaster.error(response.message || '店铺管理列表更新失败');
      }
    } catch (error) {
      toaster.error('更新失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const showDeleteConfirmation = (storeId: ListStore['id']) => {
    deleteConfirmationRef.current?.showModal();
    setToBeDelete(storeList.find(({ id: cid }) => cid === storeId));
  };

  const handleDelete = async () => {
    if (toBeDelete) {
      const transformedData = {
        syncConfigWdtWeiWaiXuLie: {
          store: storeList.filter(
            ({ id: storeId }) => storeId !== toBeDelete.id,
          ),
        },
      };
      try {
        const response = await updateStoreById(id, transformedData);
        if (response.success) {
          toaster.success('店铺管理列表删除成功');
        } else {
          toaster.error(response.message || '店铺管理列表删除失败');
        }
      } catch (error) {
        toaster.error('删除失败，请重试');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return {
    handleUpdateStore,
    handleDelete,
    showDeleteConfirmation,
    deleteConfirmationRef,
    toBeDelete,
    isLoading,
    storeList,
    handleCreateStore,
    control,
    createRef,
    resellers,
  };
};
const [useEditPortalStoreList, EditPortalStoreListProvider] =
  createHookedContext(useHook);

export { EditPortalStoreListProvider, useEditPortalStoreList };
