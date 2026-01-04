import { DownloadOutlined, FilterOutlined, PlusOutlined, RedoOutlined, UploadOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, Dropdown, MenuProps, Popover, Space, Table, Tooltip, Tree } from "antd";
import type { ColumnType, TableProps } from "antd/es/table";
import { FilterValue, SorterResult, TablePaginationConfig } from "antd/es/table/interface";
import type { DataNode } from "antd/es/tree";
import { Rule } from "async-validator";
import { get, isArray, isEmpty, min } from "lodash";
import React, { useCallback, useEffect, useMemo, useState, type JSX } from "react";
import styled from "styled-components";

import { Format } from "src/components/format";
import { MAX_TABLE_RECORDS } from "src/config";
import { Omits } from "src/lib/lang/ts-helpers";

import { EditableCell, EditableCellProps } from "./ad-editable-cell";

export declare type ExtraTool = {
  icon?: React.ReactElement<any>;
  tooltip?: string;
  handler?: () => void;
  render?: () => JSX.Element;
};

export type AdTableOnChangeOpts = {
  _limit?: number;
  _offset?: number;
  _sort?: string;
};

type EditableCellExtendedProps<RecordType> = Pick<
  EditableCellProps<RecordType>,
  | "title"
  | "dataIndex"
  | "dataKey"
  | "initialValue"
  | "editable"
  | "editor"
  | "renderEditor"
  | "handleSave"
  | "forceEditing"
>;

export type AdColumnType<RecordType> = Omit<ColumnType<RecordType>, keyof EditableCellExtendedProps<RecordType>> &
  EditableCellExtendedProps<RecordType> & {
    defaultHidden?: boolean;
    filterDisabled?: boolean;
    compute?: (val: any, record: RecordType) => any;
    _width?: number;
    rules?: Rule;
    import?: any;
  };

export type AdColumnsType<RecordType> = AdColumnType<RecordType>[];

interface AdTableProps<RecordType> extends Omits<TableProps<RecordType>, ["columns", "onChange", "title"]> {
  columns?: AdColumnsType<RecordType>;
  columnFilterTooltip?: string; // 列筛选按钮tip
  exportTooltip?: string; // 导出按钮tip
  extraTools?: React.ReactElement<any>; // 扩展栏，在工具栏左侧，可自定义
  refreshTooltip?: string; // 刷新按钮tip
  addNewTooltip?: string; // 新建按钮tip
  uploadTooltip?: string; // 上传按钮tip
  showColumnsFilter?: boolean; // 显示列筛选按钮
  showKeys?: string[]; // 列筛选
  onShowKeysChange?: (keys: string[]) => void; // 列筛选变化时触发
  title?: string | React.ReactNode; // 表格名称
  showSubtitle?: boolean; // 是否表格子标题
  showHeader?: boolean; //是否展示头部
  tooltip?: React.ReactNode; // 表格顶部组件
  wrapperStyle?: React.CSSProperties;
  onChange?: (opt: AdTableOnChangeOpts) => void; // 分页、筛选、排序变化时触发
  onRefresh?: () => void; // 刷新相应
  onExport?: () => void; // 导出响应
  onAddNew?: () => void; // 新建响应
  onUpload?: () => void; // 上传响应
  customAddItems?: MenuProps["items"]; // 自定义新建响应
  handleSave?: (update: Partial<RecordType>, record: RecordType) => Promise<boolean>;
}

let locale = {
  emptyText: "--",
};

const ExtraButtonStyle = {
  color: "#999",
  padding: 0,
  lineHeight: 0,
};

const ExtraContainer = styled.div`
  padding: 0px 12px;
`;
/**
 * title: 表格标题
 * dataIndex: 列数据在数据项中对应的路径，支持通过数组查询嵌套路径
 * key: 如果 dataIndex 不是一个唯一的 string，需要为这一列指定一个 key
 */
function columnsToTreeData(columns: AdColumnsType<any> = []): DataNode[] {
  return columns
    .filter((item) => item.dataIndex)
    .map((col: AdColumnType<any>) => ({
      title: col.title as string,
      key: getColKey(col) as string,
      disabled: col.filterDisabled,
    }));
}

const getColKey = (col: AdColumnType<any>) => {
  if (col.key) return col.key as string;
  if (isArray(col.dataIndex)) return col.dataIndex.join(".");
  return col.dataIndex as string;
};

const components = {
  body: {
    cell: EditableCell,
  },
};

const isDataCol = (col) => !!(col.dataIndex || col.key);

export function AdTable<RecordType extends object = any>({
  columnFilterTooltip = "列筛选",
  columns = [],
  exportTooltip = "导出",
  extraTools,
  pagination,
  refreshTooltip = "刷新",
  addNewTooltip = "新建",
  uploadTooltip = "上传",
  showColumnsFilter = true,
  showKeys: columnKeys,
  showHeader = true,
  title,
  showSubtitle = true,
  tooltip,
  wrapperStyle,
  onExport,
  onRefresh,
  onChange,
  onAddNew,
  onUpload,
  onShowKeysChange,
  customAddItems = [],
  rowKey = "id",
  handleSave,
  dataSource: initialDataSource,
  ...rest
}: AdTableProps<RecordType>) {
  const [dataSource, setDataSource] = useState(initialDataSource || []);

  useEffect(() => {
    setDataSource(initialDataSource);
  }, [initialDataSource]);

  const defaultShowKeys = useMemo(
    () =>
      columns
        .filter((col: AdColumnType<RecordType>) => isDataCol(col) && !col.defaultHidden)
        .map((col: AdColumnType<RecordType>) => getColKey(col)),
    [columns]
  );

  const [showKeys, setShowKeys] = React.useState<string[]>(columnKeys || defaultShowKeys);

  useEffect(() => {
    setShowKeys(columnKeys || defaultShowKeys);
  }, [columnKeys]);

  useEffect(() => {
    onShowKeysChange?.(showKeys);
  }, [showKeys]);

  const treeData = useMemo(() => columnsToTreeData(columns), [columns]);
  const showColumns = useMemo(
    () =>
      columns
        .filter((col: AdColumnType<RecordType>) => !isDataCol(col) || showKeys.includes(getColKey(col)))
        .map((col) => {
          const newCol = { ...col };
          if (col.editable) {
            newCol.onCell = (record: RecordType): EditableCellProps<RecordType> => ({
              record,
              title: col.title,
              dataIndex: col.dataIndex,
              dataKey: col.dataKey,
              initialValue: col.initialValue,
              editable: col.editable,
              editor: col.editor,
              forceEditing: col.forceEditing,
              renderEditor: col.renderEditor,
              handleSave,
            });
          }
          return newCol;
        })
        .map((c) => {
          const { compute, render } = c;
          if (!render && compute) {
            return {
              ...c,
              render: (val: any, record: RecordType) => {
                return <Format value={compute(val, record)} />;
              },
            };
          }
          if (!render && c.dataIndex) {
            const props: any = {};
            if (c.editable) {
              props.isValid = (v: any) => typeof v !== "undefined" && v !== null && v !== "";
            }
            return { ...c, render: (val: any) => <Format value={val} {...props} /> };
          }
          return c;
        }),
    [columns, showKeys]
  );

  const handleChange = useCallback(
    (
      pagination: TablePaginationConfig,
      filters: Record<string, FilterValue | null>,
      sorter: SorterResult<RecordType> | SorterResult<RecordType>[]
    ) => {
      if (onChange) {
        const values: AdTableOnChangeOpts = {};
        const { current = 1, pageSize = 10 } = pagination;
        values._limit = pageSize;
        values._offset = (current - 1) * pageSize;

        // 这个地方排序只处理了单列排序
        // TODO: 多列排序
        const { field, order } = sorter as SorterResult<RecordType>;
        if (order) {
          values._sort = `${order === "ascend" ? "" : "-"}${isArray(field) ? field.join(".") : field}`;
        } else {
          values._sort = undefined; //values需要一个显式的属性，以便于在search合并时覆盖之前的属性
        }

        onChange({ ...values, ...filters });
      }
    },
    [onChange]
  );

  let total = get(pagination, "total") || dataSource?.length || 0;
  const isOverLimit = total > Number(MAX_TABLE_RECORDS);
  total = min([total, Number(MAX_TABLE_RECORDS)]);
  const toggleCheckAll = (checkedKeys, treeData, setCheckedKeys) => {
    setCheckedKeys(checkedKeys.length < treeData.length ? treeData.map((item) => item.key) : []);
  };

  const PopoverTitle = ({ checkedKeys, treeData, onCheckAll }) => (
    <PopoverTitleContainer>
      <Space>
        <Checkbox
          checked={checkedKeys.length === treeData.length}
          indeterminate={checkedKeys.length > 0 && checkedKeys.length < treeData.length}
          onChange={() => onCheckAll(checkedKeys, treeData)}
        ></Checkbox>
        <span>{columnFilterTooltip}</span>
      </Space>
    </PopoverTitleContainer>
  );

  const filterTree = (
    <div style={{ marginLeft: -12 }}>
      <Tree
        checkable
        checkedKeys={showKeys}
        onCheck={(checkedKeys) => {
          setShowKeys(checkedKeys as string[]);
        }}
        selectable={false}
        treeData={treeData}
      />
    </div>
  );

  const Title = title ? (
    <div>
      {title}
      {showSubtitle && (
        <span className="sub-title">
          共 {total} 条{isOverLimit && "+"}
        </span>
      )}
    </div>
  ) : null;

  return (
    <Container
      className={`${!showHeader ? "hide-header" : ""} ${rest.scroll?.y === "flex" ? "y-flex" : ""}`}
      title={Title}
      style={wrapperStyle}
      styles={{
        body: {
          padding: "0px 24px",
        },
      }}
      extra={
        <Space>
          <ExtraContainer>{extraTools}</ExtraContainer>

          {onAddNew && (
            <Tooltip title={addNewTooltip}>
              <Button type="link" size="large" style={ExtraButtonStyle} onClick={onAddNew}>
                <PlusOutlined />
              </Button>
            </Tooltip>
          )}

          {!isEmpty(customAddItems) && (
            <Dropdown menu={{ items: customAddItems }} placement="bottom" trigger={["click"]}>
              <Tooltip title={addNewTooltip}>
                <Button type="link" size="large" style={ExtraButtonStyle}>
                  <PlusOutlined />
                </Button>
              </Tooltip>
            </Dropdown>
          )}

          {onRefresh && (
            <Tooltip title={refreshTooltip}>
              <Button type="link" size="large" style={ExtraButtonStyle} onClick={onRefresh}>
                <RedoOutlined />
              </Button>
            </Tooltip>
          )}

          {showColumnsFilter && (
            <Popover
              placement="bottomRight"
              content={filterTree}
              arrow={false}
              title={
                <PopoverTitle
                  checkedKeys={showKeys}
                  treeData={treeData}
                  onCheckAll={(checkedKeys) => toggleCheckAll(checkedKeys, treeData, setShowKeys)}
                />
              }
            >
              <Button type="link" size="large" style={ExtraButtonStyle}>
                <FilterOutlined />
              </Button>
            </Popover>
          )}

          {onUpload && (
            <Tooltip title={uploadTooltip}>
              <Button type="link" size="large" style={ExtraButtonStyle} onClick={onUpload}>
                <UploadOutlined />
              </Button>
            </Tooltip>
          )}

          {onExport && (
            <Tooltip title={exportTooltip}>
              <Button type="link" size="large" style={ExtraButtonStyle} onClick={onExport}>
                <DownloadOutlined />
              </Button>
            </Tooltip>
          )}
        </Space>
      }
    >
      {tooltip}
      <Table
        components={components}
        locale={locale}
        columns={showColumns}
        onChange={handleChange}
        rowKey={rowKey}
        pagination={
          pagination && {
            ...pagination,
            total,
            showSizeChanger: true,
            showTotal: () => `共 ${total} 条${isOverLimit ? "+" : ""}`,
          }
        }
        dataSource={dataSource}
        {...rest}
      />
    </Container>
  );
}

const Container = styled(Card)`
  border: none !important;

  &.y-flex {
    display: flex;
    flex-direction: column;
    flex-grow: 1;

    .ant-spin-nested-loading,
    .ant-spin-container {
      height: 100%;
    }

    .ant-spin-container {
      display: flex;
      flex-direction: column;

      .ant-table {
        flex-grow: 1;
      }

      .ant-table-container {
        display: flex;
        flex-direction: column;
        height: 100%;

        .ant-table-body {
          height: 0;
          flex-grow: 1;
        }
      }
    }

    .ant-card-body {
      display: flex;
      flex-grow: 1;
    }
  }

  &.hide-header .ant-card-head {
    display: none;
  }

  .ant-card-head {
    border: 0 !important;
    .ant-card-extra {
      padding: 8px 0;
    }
  }

  .sub-title {
    font-size: 14px;
    font-weight: normal;
    margin-left: 8px;
  }
`;
const PopoverTitleContainer = styled.div`
  padding: 0 12px;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 8px;
  margin-bottom: 8px;
  .ant-space {
    display: flex;
    justify-content: space-between;
  }
`;
