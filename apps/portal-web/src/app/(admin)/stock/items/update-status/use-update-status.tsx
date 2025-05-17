"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import { updateDeviceStatusAction } from "@/app/(admin)/stock/action";
import type {
  ProcessableItem,
  SyncStatus,
} from "@/components/batch-action-modal";
import type { DeviceStatusUiItem } from "@/features/device";

import { updateStatusSchema } from "./schema";

import type { UpdateStatusSchemaType } from "./schema";

export interface UpdateStatusDto extends ProcessableItem {
  sn: string;
  salesStatus?: {
    status: SyncStatus;
    errorMsg?: string;
  };
}

const useUpdateStatus = () => {
  const [statusToUpdate, setStatusToUpdate] = useState<DeviceStatusUiItem>();
  const [updateDtos, setUpdateDtos] = useState<UpdateStatusDto[]>([]);
  const [showProcess, setShowProcess] = useState<boolean>(false);
  const { handleSubmit, setValue, watch, setError, clearErrors, formState } =
    useForm<UpdateStatusSchemaType>({
      resolver: zodResolver(updateStatusSchema),
      defaultValues: {
        snList: [],
      },
    });

  const handleSubmitSnList = handleSubmit((data) => {
    const dtos: UpdateStatusDto[] = data.snList.map(
      (sn: string, index: number) => ({
        sn,
        key: index,
      }),
    );
    setUpdateDtos(dtos);
    setShowProcess(true);
  });

  const handleUpdateStatus = useCallback<
    (dto: UpdateStatusDto) => Promise<UpdateStatusDto>
  >(
    async (dto) => {
      const result = await updateDeviceStatusAction(
        dto.sn,
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-non-null-asserted-optional-chain -- statusToUpdate 是前置操作的结果
        statusToUpdate?.value!,
      );
      const salesStatus = {
        status: (result.success ? "success" : "danger") as SyncStatus,
        errorMsg: result.errors ? result.message || "请求失败" : "",
      };
      return {
        ...dto,
        salesStatus,
        multiStatus: {
          salesStatus,
        },
      };
    },
    [statusToUpdate?.value],
  );

  return {
    handleSubmitSnList,
    handleUpdateStatus,
    setValue,
    watch,
    setError,
    clearErrors,
    statusToUpdate,
    setStatusToUpdate,
    formState,
    showProcess,
    setShowProcess,
    updateDtos,
  };
};
export { useUpdateStatus };
