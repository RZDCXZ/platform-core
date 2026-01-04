import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, MinusCircleOutlined } from "@ant-design/icons";
import { Button, Flex, message, Modal, Progress, Space, Table, TableColumnsType, Typography } from "antd";
import { AxiosResponse } from "axios";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { styled } from "styled-components";
import XLSX from "xlsx-js-style";

import { useMeInfo } from "src/features/me";
import { toMediaDuration } from "src/lib/lang/time";

type BatchActionModalProps<T> = {
  open: boolean;
  dataSource: T[]; // 泛型 dataSource 只包含表格的基础数据
  columns: (TableColumnsType<T>[number] | ColumnConfig)[]; // 支持普通列和状态列配置
  title?: string;
  excelDesc?: string;
  width?: number; // 宽度
  onClose: () => void;
  onFinish?: () => void;
  actionFn: (item: T) => Promise<AxiosResponse>;
};

interface BaseType {
  key?: React.Key;
  actionTime?: string;
  status?: "waiting" | "doing" | "success" | "danger";
  errorMsg?: string;
  // 多状态模式
  multiStatus?: Record<
    string,
    {
      status?: "waiting" | "doing" | "success" | "danger";
      errorMsg?: string;
    }
  >;
}

const StatusMap = {
  waiting: { icon: <MinusCircleOutlined />, text: "等待中" },
  doing: { icon: <ClockCircleOutlined />, text: "正在处理" },
  success: { icon: <CheckCircleOutlined style={{ color: "#5deaa5" }} />, text: "成功" },
  danger: { icon: <CloseCircleOutlined style={{ color: "#f54000" }} />, text: "错误：" },
};

// 自定义列配置
interface ColumnConfig {
  title: string;
  dataIndex: string;
  isStatusColumn?: boolean; // 标识是否为状态列
}

// 状态单元格
const StatusCell = ({ status, errorMsg }: { status: string; errorMsg?: string }) => (
  <Space>
    {StatusMap[status].icon}
    <Typography.Text type={status === "danger" ? "danger" : undefined}>
      {StatusMap[status].text}
      {status === "danger" && errorMsg && <>: {errorMsg}</>}
    </Typography.Text>
  </Space>
);

export const BatchActionModal = <T extends BaseType>(props: BatchActionModalProps<T>) => {
  const [tableData, setTableData] = useState<T[]>([]);
  const [{ result: meInfo }] = useMeInfo();

  const timeRef = useRef({
    startTime: 0,
    endTime: 0,
  });

  // 更新指定项的状态
  const updateItem = useCallback((index: number, item: Partial<BaseType>) => {
    setTableData((prev) => {
      const updatedData = [...prev];
      updatedData[index] = { ...updatedData[index], ...item };
      return updatedData;
    });
  }, []);

  // 判断是否为多状态模式 传入的列是否包含isStatusColumn 有包含的则表示是多状态模式
  const isMultiStatus = useMemo(() => {
    return props.columns.some((col) => "isStatusColumn" in col && col.isStatusColumn);
  }, [props.columns]);

  // 执行操作并更新状态
  const executeAction = useCallback(
    async (item: T, index: number) => {
      const actionTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
      const statusColumns = props.columns.filter(
        (col): col is ColumnConfig => "isStatusColumn" in col && col.isStatusColumn
      );

      // 设置初始状态
      if (statusColumns.length > 0) {
        // 多状态模式
        const multiStatus: Record<string, { status: "doing" }> = {};

        // 为每个状态列设置初始状态
        statusColumns.forEach((col) => {
          multiStatus[col.dataIndex] = { status: "doing" };
        });

        updateItem(index, {
          actionTime,
          ...multiStatus,
        });
      } else {
        // 单状态模式
        updateItem(index, {
          actionTime,
          status: "doing",
        });
      }

      // 执行操作
      try {
        const response = await props.actionFn(item);
        if (statusColumns.length > 0) {
          // 多状态模式
          updateItem(index, response.data);
        } else {
          // 单状态模式
          updateItem(index, {
            status: "success",
            errorMsg: response.data?.errorMsg,
          });
        }
      } catch (error) {
        const { response, message } = error;
        if (statusColumns.length > 0) {
          // 多状态模式
          updateItem(index, {
            ...response?.data,
            errorMsg: response?.data?.message || message,
          });
        } else {
          // 单状态模式
          updateItem(index, {
            status: "danger",
            errorMsg: response?.data?.message || message,
          });
        }
      }
    },
    [props.actionFn, props.columns, updateItem]
  );

  const onStart = useCallback(async () => {
    timeRef.current.startTime = new Date().getTime();
    for (let index = 0; index < props.dataSource.length; index++) {
      await executeAction(props.dataSource[index], index); // 按顺序执行
    }
    timeRef.current.endTime = new Date().getTime();
    props.onFinish?.();
  }, [props.dataSource, executeAction]);

  useEffect(() => {
    if (props.open) {
      const initialData = props.dataSource.map((item, index) => ({
        ...item,
        key: index,
        actionTime: "",
        status: "waiting",
        errorMsg: "",
      }));

      if (isMultiStatus) {
        // 在多状态模式下添加 multiStatus
        initialData.forEach((item) => {
          // 获取所有状态列
          const statusColumns = props.columns.filter(
            (col): col is ColumnConfig => "isStatusColumn" in col && col.isStatusColumn
          );

          // 初始化每个状态列的状态
          item.multiStatus = Object.fromEntries(
            statusColumns.map((col) => [col.dataIndex, { status: "waiting", errorMsg: "" }])
          );
        });
      }

      setTableData(initialData);
      onStart();
    }
  }, [props.open, props.dataSource]);

  const [finishCount, errorCount, totalCount] = useMemo(() => {
    let finish = 0;
    let error = 0;
    tableData.forEach((data) => {
      if (data.status !== "waiting" && data.status !== "doing") finish++;
      if (data.status === "danger") error++;
    });
    return [finish, error, tableData.length];
  }, [tableData]);

  const columns = useMemo(() => {
    // 处理普通列和状态列
    const processedColumns = props.columns.map((col) => {
      if ("isStatusColumn" in col && col.isStatusColumn) {
        return {
          ...col,
          render: (value: { status: string; errorMsg?: string }) => (
            <StatusCell status={value?.status || "waiting"} errorMsg={value?.errorMsg} />
          ),
        };
      }
      return col;
    });

    const mergedColumns = [
      ...processedColumns,
      {
        title: "操作时间",
        dataIndex: "actionTime",
      },
    ];

    // 非多状态模式下添加状态列 多状态模式下不用显示整体的状态列
    if (!isMultiStatus) {
      mergedColumns.push({
        title: "状态",
        dataIndex: "status",
        render: (value: string, record: BaseType) => <StatusCell status={value} errorMsg={record.errorMsg} />,
      });
    }

    return mergedColumns;
  }, [props.columns, isMultiStatus]);

  const onDownloadLog = () => {
    if (finishCount !== totalCount) return message.warning("批量执行中，请在执行完成后重试");
    const wb = XLSX.utils.book_new();
    const headers = columns.map((col) => col.title); // 表头自动生成
    const ws = XLSX.utils.aoa_to_sheet([
      [`${props.title}批量操作记录`],
      [
        `操作内容：${props.title}\n操作人：${meInfo.username}\n共 ${totalCount} 条，成功 ${totalCount - errorCount} 条，失败 ${errorCount} 条，用时 ${toMediaDuration((timeRef.current.endTime - timeRef.current.startTime) / 1000)}`,
      ],
      headers,
    ]);

    ws["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: headers.length - 1 } },
    ];

    ws["!rows"] = [{ hpt: 20 }, { hpt: 100 }];
    ws["!cols"] = headers.map(() => ({ wch: 30 }));

    // 设置合并单元格的样式，启用自动换行
    ws["A1"].s = { alignment: { wrapText: true, vertical: "center" } };
    ws["A2"].s = { alignment: { wrapText: true, vertical: "center" } };

    XLSX.utils.sheet_add_json(
      ws,
      tableData.map((item) => {
        const rowData: Record<string, any> = {};
        columns.forEach((col) => {
          if ("dataIndex" in col) {
            if ("isStatusColumn" in col && col.isStatusColumn) {
              // 处理多状态
              const value = item[col.dataIndex as string];
              const status = value?.status || "waiting";
              rowData[col.title as string] = `${StatusMap[status].text}${
                status === "danger" && value?.errorMsg ? ": " + value.errorMsg : ""
              }`;
            } else if (col.dataIndex === "status") {
              // 处理单状态
              rowData[col.title as string] = StatusMap[item.status as string].text + (item.errorMsg || "");
            } else {
              // 处理普通字段
              rowData[col.title as string] = item[col.dataIndex as string];
            }
          }
        });
        return rowData;
      }),
      { skipHeader: true, origin: `A${3 + 1}` }
    );

    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, `${props.title}批量操作记录.xlsx`);
  };

  return (
    <Modal open={props.open} title={props.title} onCancel={props.onClose} footer={null} width={props.width ?? 680}>
      <Container>
        <Flex justify="space-between" align="center">
          <Typography.Text type="secondary">
            已完成 {finishCount}/{totalCount} 失败 {errorCount}
          </Typography.Text>
          <Button type="link" onClick={onDownloadLog}>
            点击下载日志
          </Button>
        </Flex>

        <Space direction="vertical">
          <Progress percent={(finishCount / totalCount) * 100} showInfo={false} />
          <Table<T>
            rowKey={(record) => record.key}
            columns={columns}
            dataSource={tableData}
            scroll={{ y: 55 * 5 }}
            pagination={false}
          />
        </Space>
      </Container>
    </Modal>
  );
};

const Container = styled.div`
  padding: 24px 0;
`;
