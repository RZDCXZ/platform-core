"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";

import {
  inboundDeviceAction,
  outboundDeviceAction,
} from "@/app/(admin)/stock/action";
import type {
  ProcessableItem,
  SyncStatus,
} from "@/components/batch-action-modal";
import type { DeviceStockStatusUiItem } from "@/features/device";
import type { StockTxnOutboundType } from "@/features/stock";

import { updateStockStatusSchema } from "./schema";

import type { UpdateStockStatusSchemaType } from "./schema";

export interface UpdateStockStatusDto extends ProcessableItem {
  sn: string;
  outboundType?: StockTxnOutboundType;
  resellerId?: string;
  salesStatus?: {
    status: SyncStatus;
    errorMsg?: string;
  };
}

const useUpdateStockStatus = () => {
  const [statusToUpdate, setStatusToUpdate] =
    useState<DeviceStockStatusUiItem>();
  const [updateDtos, setUpdateDtos] = useState<UpdateStockStatusDto[]>([]);
  const [showProcess, setShowProcess] = useState<boolean>(false);
  const formMethods = useForm<UpdateStockStatusSchemaType>({
    resolver: zodResolver(updateStockStatusSchema),
    defaultValues: {
      snList: [],
      outboundType: "WHOLESALE",
      resellerId: "",
    },
  });

  const {
    handleSubmit,
    setValue,
    watch,
    setError,
    clearErrors,
    formState,
    control,
  } = formMethods;

  const handleSubmitSnList = handleSubmit((data) => {
    const dtos: UpdateStockStatusDto[] = data.snList.map(
      (sn: string, index: number) => ({
        sn,
        key: index,
        outboundType:
          statusToUpdate?.value === "STOCK_OUT"
            ? // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 前置操作，必然有值
              data.outboundType!
            : undefined,
        resellerId:
          statusToUpdate?.value === "STOCK_OUT" ? data.resellerId : undefined,
      }),
    );
    setUpdateDtos(dtos);
    setShowProcess(true);
  });

  const handleUpdateStatus = useCallback<
    (dto: UpdateStockStatusDto) => Promise<UpdateStockStatusDto>
  >(
    async (dto) => {
      if (statusToUpdate?.value === "IN_STOCK") {
        const result = await inboundDeviceAction(dto.sn);
        const salesStatus = {
          status: (result.success ? "success" : "danger") as SyncStatus,
          errorMsg: result.errors ? result.message || "请求失败" : "",
        };
        return {
          ...dto,
          resellerId: dto.resellerId ? dto.resellerId : undefined,
          salesStatus,
          multiStatus: {
            salesStatus,
          },
        };
      }
      const result = await outboundDeviceAction(
        dto.sn,
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 前置操作，必然有值
        dto.outboundType!,
        dto.resellerId,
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
    control,
    setError,
    clearErrors,
    statusToUpdate,
    setStatusToUpdate,
    formState,
    showProcess,
    setShowProcess,
    updateDtos,
    formMethods,
  };
};
export { useUpdateStockStatus };
