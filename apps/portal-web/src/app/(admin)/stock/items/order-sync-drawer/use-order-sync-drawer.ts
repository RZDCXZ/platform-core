'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

import { read, utils } from 'xlsx-js-style';

import {
  updateDeviceStatusAction,
  updateDeviceSalesOrder,
  outboundDeviceAction,
} from '@/app/(admin)/stock/action';
import type { StatusItem, SyncStatus } from '@/components/batch-action-modal';

// 定义订单数据结构
export interface OrderData {
  sn: string;
  salesOrderNo: string;
  key?: number;
  actionTime?: string;
  multiStatus?: Record<string, StatusItem>;
  orderStatus?: {
    status: SyncStatus;
    errorMsg?: string;
  };
  salesStatus?: {
    status: SyncStatus;
    errorMsg?: string;
  };
  stockStatus?: {
    status: SyncStatus;
    errorMsg?: string;
  };
}

export function useOrderSyncDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedData, setParsedData] = useState<OrderData[]>([]);
  const [uploadError, setUploadError] = useState<string | undefined>();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // 重置所有状态的函数
  const resetAllState = useCallback(() => {
    setParsedData([]);
    setSelectedFile(null);
    setUploadError(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  // 监听isOpen状态，当drawer关闭时重置所有状态
  useEffect(() => {
    if (!isOpen) {
      resetAllState();
    }
  }, [isOpen, resetAllState]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return false;

      setSelectedFile(file);
      setUploadError(undefined);

      if (file.size === 0) {
        setUploadError('上传的文件为空');
        return false;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = event.target?.result;
          const workbook = read(data, { type: 'array' });

          if (!workbook.SheetNames.length) {
            throw new Error('Excel 文件格式错误：未找到工作表');
          }

          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = utils.sheet_to_json(firstSheet, {
            header: 1,
          });

          if (jsonData.length <= 1) {
            throw new Error('Excel 文件内容为空');
          }

          // 检查列数是否为2
          const headerRow = jsonData[0] as string[];
          if (headerRow.length !== 2) {
            throw new Error('文件格式错误');
          }

          const rows = jsonData.slice(1) as string[][];
          const filteredRows = rows.filter((row) =>
            row.some((cell) => cell.toString().trim()),
          );

          const retailData: OrderData[] = filteredRows.map((row, index) => {
            const [sn, salesOrderNo] = row as [string, string];

            const excelRowNumber = 1 + rows.indexOf(row) + 1;

            if (!sn || !salesOrderNo) {
              throw new Error(`第 ${excelRowNumber} 行数据不完整，请检查`);
            }

            // 验证SN格式
            if (!/^[0-9A-Z]{16}$/.test(sn)) {
              throw new Error(`第 ${excelRowNumber} 行SN格式错误: ${sn}`);
            }

            return {
              key: index,
              sn,
              salesOrderNo,
            };
          });

          setParsedData(retailData);
        } catch (error) {
          setUploadError(error instanceof Error ? error.message : '未知错误');
          setParsedData([]);
          return false;
        }
      };

      reader.onerror = () => {
        setUploadError('文件读取失败');
        setParsedData([]);
      };

      reader.readAsArrayBuffer(file);

      // 重置input，允许上传相同文件
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      return false;
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : '未知错误');
      setParsedData([]);
      return false;
    }
  };

  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  const processItemLogic = useCallback<(item: OrderData) => Promise<OrderData>>(
    async (item) => {
      const results = await Promise.allSettled([
        // 更新设备状态
        updateDeviceStatusAction(item.sn, 'SHIPPED'),
        // 出库
        outboundDeviceAction(item.sn, 'RETAIL'),
        // 更新设备销售单号
        updateDeviceSalesOrder(item.sn, item.salesOrderNo),
      ]);

      const salesStatus = {
        status: (results[0].status === 'fulfilled' && results[0].value.success
          ? 'success'
          : 'danger') as SyncStatus,
        errorMsg:
          results[0].status === 'fulfilled'
            ? results[0].value.message || ''
            : '请求失败',
      };

      const stockStatus = {
        status: (results[1].status === 'fulfilled' && results[1].value.success
          ? 'success'
          : 'danger') as SyncStatus,
        errorMsg:
          results[1].status === 'fulfilled'
            ? results[1].value.message || ''
            : '请求失败',
      };

      const orderStatus = {
        status: (results[2].status === 'fulfilled' && results[2].value.success
          ? 'success'
          : 'danger') as SyncStatus,
        errorMsg:
          results[2].status === 'fulfilled'
            ? results[2].value.message || ''
            : '请求失败',
      };

      return {
        ...item,
        salesStatus,
        stockStatus,
        orderStatus,
        multiStatus: {
          salesStatus,
          stockStatus,
          orderStatus,
        },
      };
    },
    [],
  );

  const handleCancel = () => {
    resetAllState();
    onClose();
  };

  return {
    isOpen,
    fileInputRef,
    parsedData,
    selectedFile,
    uploadError,
    handleFileChange,
    handleClickUpload,
    handleCancel,
    processItemLogic,
  };
}
