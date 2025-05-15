import { lodash } from "@repo/ts-utils/lodash";
import { Loader2 } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { useEffect, useState } from "react";
import { MAX_TABLE_RECORDS } from "src/config";
import { ExportStatus, useExport } from "src/lib/react-xlsx";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

import type { ApiResult } from "src/lib/react-xlsx";

interface ModalExportProps<K extends object, T extends object = object> {
  api: (params: K) => Promise<ApiResult<T> | undefined>;
  dataSource?: unknown[];
  args?: K;
  columns: unknown[];
  filename?: string;
  onClose: () => void;
  onFinish?: () => void;
  title?: string;
  total?: number;
  options?: {
    onSuccess?: () => void;
    onFailure?: (error: unknown) => void;
    showRowNo?: boolean;
  };
}

function getTip(status: ExportStatus, error?: string) {
  switch (status) {
    case ExportStatus.INIT:
      return "准备导出";
    case ExportStatus.FETCHING:
      return "正在下载...";
    case ExportStatus.WRITING:
      return "正在写入文件...";
    case ExportStatus.SUCCESS:
      return "导出成功";
    case ExportStatus.FAILURE:
      return error || "导出失败";
  }
}

function getColor(status: ExportStatus) {
  switch (status) {
    case ExportStatus.FAILURE:
      return "red";
    default:
  }
}

function getLoading(status: ExportStatus) {
  switch (status) {
    case ExportStatus.FETCHING:
    case ExportStatus.WRITING:
      return true;
    default:
      return false;
  }
}

function getOkText(status: ExportStatus) {
  switch (status) {
    case ExportStatus.SUCCESS:
      return "完成";
    case ExportStatus.FAILURE:
      return "关闭";
    default:
      return "导出";
  }
}

export function ExportModal<K extends object, T extends object = object>(
  props: ModalExportProps<K, T>,
) {
  const {
    api,
    dataSource,
    args,
    columns,
    filename,
    onClose,
    onFinish,
    title,
    total: totalProps,
    options,
  } = props;
  const [state, callExport] = useExport<K, T>(
    api,
    columns,
    options,
    dataSource,
  );

  const { progress, status, error } = state;
  const [total, setTotal] = useState(0);

  const handleClose = () => {
    onClose();
  };
  const handleOk = async (): Promise<void> => {
    if (status === ExportStatus.INIT) {
      await callExport(args, filename);
    }
    if (status === ExportStatus.SUCCESS || status === ExportStatus.FAILURE) {
      onFinish?.();
      onClose();
    }
  };

  useEffect(() => {
    if (!totalProps) {
      const getTotalCount = async () => {
        const res = await api({
          ...(args || {}),
          limit: 10,
        } as K);
        if (res) {
          setTotal(res.total);
        }
      };
      void getTotalCount();
    }
  }, [api, args, totalProps]);

  return (
    <Modal backdrop={false} open title={title}>
      {/* <form method="dialog">
        <Button
          aria-label="Close modal"
          className="absolute right-2 top-2"
          color="ghost"
          disabled={status !== ExportStatus.WRITING}
          onClick={handleClose}
          shape="circle"
          size="sm"
        >
          <X className="h-4" />
        </Button>
      </form> */}
      <ModalHeader className="!text-[16px] font-bold">{title}</ModalHeader>
      <ModalBody className="text-[14px]">
        {`本次将导出 ${lodash.min([totalProps || total, MAX_TABLE_RECORDS])} 条记录。`}
        <p className="my-2" style={{ color: getColor(status) }}>
          {getTip(status, error)}
        </p>
        <Progress
          className="h-[20px] w-[450px]"
          color={status === ExportStatus.FAILURE ? "error" : "primary"}
          value={progress}
        />
      </ModalBody>
      <ModalActions className="flex gap-4">
        <form method="dialog">
          <Button
            color="error"
            disabled={
              status !== ExportStatus.WRITING && status !== ExportStatus.INIT
            }
            onClick={handleClose}
            size="sm"
          >
            取消
          </Button>
        </form>
        <form method="dialog">
          <Button
            color="primary"
            disabled={[ExportStatus.FETCHING].includes(status)}
            onClick={handleOk}
            size="sm"
          >
            {getLoading(status) && <Loader2 className="mr-2 animate-spin" />}
            {getOkText(status)}
          </Button>
        </form>
      </ModalActions>
    </Modal>
  );
}
