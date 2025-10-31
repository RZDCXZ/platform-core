"use client";

import { Check, Download } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { read, utils } from "xlsx";

import { createMaterialAction } from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import { BatchTable, ProcessableItem, StatusItem, type BatchTableColumn, type SyncStatus } from "@/components/batch-executor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Uploader } from "@/components/uploader";
import {
  FileTypeAlias,
  FileValidationResult,
} from "@/components/uploader/types";
import dayjs from "@/dayjs-config";
import { MaterialType } from "@/features/material";
import { materialTypeNameToCode } from "@/features/material/dto";
import { useToast } from "@/hooks/use-toast";

// 定义物料导入数据接口
export interface MaterialImportData extends ProcessableItem {
  key?: number;
  name: string;
  code: string;
  type: string;
  week: Date;
  actionTime?: string;
  importStatus?: {
    status: SyncStatus;
    errorMsg?: string;
  };
}

// 解析和验证结果接口
interface ParseResult {
  success: boolean;
  error?: string;
  data?: MaterialImportData[];
}

// BatchTable 列配置
const importColumns: BatchTableColumn<MaterialImportData>[] = [
  {
    accessorKey: "name",
    header: "物料名称",
  },
  {
    accessorKey: "code",
    header: "物料号",
  },
  {
    accessorKey: "type",
    header: "分类",
  },
  {
    accessorKey: "week",
    header: "周次日期",
    cell: ({ getValue }) => {
      const date = getValue<Date>();
      return dayjs(date).format("YYYY/MM/DD");
    },
  },
  {
    id: "importStatus",
    header: "状态",
    isStatusColumn: true,
  },
  {
    accessorKey: "actionTime",
    header: "操作时间",
  },
];

export function MaterialImportDialog() {
  const router = useRouter();
  const toaster = useToast();
  const { importDialogOpen, setImportDialogOpen } = useMaterial();
  const [parsedData, setParsedData] = useState<MaterialImportData[]>([]);
  const [showBatchTable, setShowBatchTable] = useState(false);

  // Dialog 打开时重置状态（但不在 BatchTable 显示时重置）
  useEffect(() => {
    if (importDialogOpen && !showBatchTable) {
      setParsedData([]);
    }
  }, [importDialogOpen, showBatchTable]);

  // 将 Excel 日期序列号转换为 Date 对象
  const excelSerialToDate = (serial: number): Date => {
    // Excel 的纪元是 1899年12月30日
    const excelEpoch = new Date(1899, 11, 30);
    return new Date(excelEpoch.getTime() + serial * 24 * 60 * 60 * 1000);
  };

  // 验证物料号格式
  const validateMaterialCode = (
    code: string,
    typeCode: string,
  ): string | null => {
    // 规则：8位数字 或 8位数字+1位大写字母
    const MATERIAL_CODE_REGEX = /^(\d{8}|\d{8}[A-Z])$/;

    if (!MATERIAL_CODE_REGEX.test(code)) {
      return "物料号格式错误，为8位数字（+1位英文）";
    }

    // 前4位必须是分类代码
    const codePrefix = code.substring(0, 4);
    if (codePrefix !== typeCode) {
      return "物料号的命名规则与分类不符";
    }

    return null;
  };

  // 验证日期格式
  const validateDateFormat = (dateValue: string | number): string | null => {
    let dateStr: string;

    // 如果是数字，说明是Excel日期序列号，需要转换
    if (typeof dateValue === "number") {
      const excelEpoch = dayjs("1899-12-30");
      const date = excelEpoch.add(dateValue, "day");
      dateStr = date.format("YYYY/M/D");
    } else {
      dateStr = dateValue;
    }

    const date = dayjs(dateStr, "YYYY/M/D", true);
    if (!date.isValid()) {
      return "格式错误，请输入日期";
    }

    return null;
  };

  // 统一的解析和验证函数
  const parseAndValidateExcelData = (
    data: (string | number)[][],
  ): ParseResult => {
    // 1. 检查是否为空
    if (data.length === 0) {
      return {
        success: false,
        error: "表格为空，请检查后重新上传。",
      };
    }

    // 2. 表头校验
    const headers = data[0] as string[];
    const requiredHeaders = ["物料名称", "物料号", "分类", "周次日期"];
    const missingHeaders = requiredHeaders.filter(
      (required) => !headers.includes(required),
    );

    if (missingHeaders.length > 0) {
      return {
        success: false,
        error: `缺少"${missingHeaders.join('"、"')}"列，请检查表格后重新上传`,
      };
    }

    // 3. 获取列索引
    const nameIndex = headers.indexOf("物料名称");
    const codeIndex = headers.indexOf("物料号");
    const typeIndex = headers.indexOf("分类");
    const weekIndex = headers.indexOf("周次日期");

    const materials: MaterialImportData[] = [];

    // 4. 数据行解析和验证
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 1;

      // 跳过空行
      if (!row || row.every((cell) => !cell)) continue;

      // 提取数据
      const name = row[nameIndex]?.toString().trim();
      const code = row[codeIndex]?.toString().trim();
      const typeName = row[typeIndex]?.toString().trim();
      const weekValue = row[weekIndex];

      // 基础字段验证
      if (!name) {
        return {
          success: false,
          error: `第${rowNum}行：物料名称不能为空`,
        };
      }

      if (!typeName) {
        return {
          success: false,
          error: `第${rowNum}行：分类不能为空`,
        };
      }

      const typeCode = materialTypeNameToCode.get(typeName);
      if (!typeCode) {
        return {
          success: false,
          error: `第${rowNum}行：分类不存在`,
        };
      }

      if (!code) {
        return {
          success: false,
          error: `第${rowNum}行：物料号不能为空`,
        };
      }

      // 验证物料号
      const codeError = validateMaterialCode(code, typeCode);
      if (codeError) {
        return {
          success: false,
          error: `第${rowNum}行：${codeError}`,
        };
      }

      if (!weekValue) {
        return {
          success: false,
          error: `第${rowNum}行：周次日期不能为空`,
        };
      }

      // 验证日期格式
      const dateError = validateDateFormat(weekValue);
      if (dateError) {
        return {
          success: false,
          error: `第${rowNum}行：${dateError}`,
        };
      }

      // 处理日期
      let weekDate: Date;
      if (typeof weekValue === "number") {
        weekDate = excelSerialToDate(weekValue);
      } else {
        weekDate = dayjs(weekValue.toString(), "YYYY/M/D", true).toDate();
      }

      // 添加到结果中
      materials.push({
        key: i - 1,
        name,
        code,
        type: typeName,
        week: weekDate,
      });
    }

    if (materials.length === 0) {
      return {
        success: false,
        error: "没有有效的数据行，请检查后重新上传。",
      };
    }

    return {
      success: true,
      data: materials,
    };
  };

  const handleValidateFile = async (
    file: File,
  ): Promise<FileValidationResult> => {
    try {
      if (!file.name.endsWith(".xlsx")) {
        return {
          valid: false,
          error: "只支持 .xlsx 格式的文件",
        };
      }

      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const data = utils.sheet_to_json(worksheet, {
        header: 1,
      }) as (string | number)[][];

      // 使用统一的解析和验证函数
      const result = parseAndValidateExcelData(data);

      if (!result.success) {
        return {
          valid: false,
          error: result.error || "数据验证失败",
        };
      }

      // 验证通过，存储解析的数据
      setParsedData(result.data || []);

      return { valid: true };
    } catch (err) {
      console.error("Excel 文件读取失败:", err);
      return { valid: false, error: "无法读取 Excel 文件内容" };
    }
  };

  // 批量导入物料的执行函数
  const processItemLogic = useCallback(async (
    item: MaterialImportData,
  ): Promise<MaterialImportData> => {
    try {
      const response = await createMaterialAction({
        name: item.name,
        type: materialTypeNameToCode.get(item.type) as MaterialType,
        code: item.code,
        week: item.week,
      }, false);
      const importStatus: StatusItem = {
        status: response.success ? "success" : "danger",
        errorMsg: response.success ? undefined : Object.values(response.errors || {}).join(", "),
      };

      return {
        ...item,
        actionTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
        importStatus,
        multiStatus: {
          importStatus,
        }
      };
    } catch (error) {
      const importStatus: StatusItem = {
        status: "danger",
        errorMsg: error instanceof Error ? error.message : "导入失败",
      };
      return {
        ...item,
        actionTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
        importStatus,
        multiStatus: {
          importStatus,
        },
      };
    }
  }, []);

  const onSubmit = () => {
    if (parsedData.length > 0) {
      setShowBatchTable(true);
    } else {
      toaster.error("没有可导入的数据");
    }
  };

  const handleBatchTableClose = () => {
    setShowBatchTable(false);
    setImportDialogOpen(false);
    // 重置状态
    setParsedData([]);
    // 刷新页面数据
    router.refresh();
  };

  return (
    <>
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
              选择文件
            </DialogTitle>
          </DialogHeader>
          <DialogBody className="p-0">
            <div className="px-5">
              {/* 下载模板按钮 */}
              <div className="mb-4 flex justify-start">
                <Link
                  className="border-border hover:bg-accent flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs"
                  href="/templates/BOM导入模版.xlsx"
                  download="BOM导入模版.xlsx"
                >
                  <Download className="size-4" />
                  下载表格模板
                </Link>
              </div>

              {/* 文件上传组件 */}
              {importDialogOpen ? (
                <Uploader
                  className="mt-4"
                  accept={FileTypeAlias.EXCEL}
                  upload={{
                    autoUpload: false,
                  }}
                  context={{
                    validator: handleValidateFile,
                    callbacks: {
                      onRemove: () => {
                        setParsedData([]);
                      }
                    }
                  }}
                  layout={{
                    selector: "drag-drop",
                    selectorConfigs: {
                      dragDrop: {
                        showFileList: true,
                      },
                    },
                  }}
                />
              ) : null}

              {/* 显示解析的数据数量 */}
              {parsedData.length > 0 && (
                <div className="mt-4 text-sm text-muted-foreground">
                  已解析 {parsedData.length} 条物料数据
                </div>
              )}
            </div>
          </DialogBody>
          <DialogFooter className="border-border border-t px-5 py-3">
            <Button
              className="rounded-lg"
              color="primary"
              disabled={parsedData.length === 0}
              onClick={onSubmit}
              size="sm"
            >
              <Check className="size-4" />
              导入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量导入表格 */}
      <BatchTable
        open={showBatchTable}
        title="物料批量导入"
        columns={importColumns}
        items={parsedData}
        execute={processItemLogic}
        onClose={handleBatchTableClose}
        concurrency={3}
      />

    </>
  );
}
