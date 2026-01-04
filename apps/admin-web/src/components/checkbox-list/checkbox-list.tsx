import { CloseOutlined } from "@ant-design/icons";
import { Badge, Button, Checkbox, Drawer, Flex, Space } from "antd";
import { CheckboxProps } from "antd/lib";
import { AxiosRequestConfig } from "axios";
import { isArray, map } from "lodash";
import React, { useState } from "react";

// 定义泛型请求参数和响应类型
interface Response<T> {
  data: T; // 假设响应中有一个 data 字段
}

// CheckboxListProps 支持泛型
interface CheckboxListProps<RequestType> {
  onChange?: (value: string[]) => void;
  value?: string[] | string;
  label: string;
  checkboxOptions?: any[]; // 支持传入的选项
  optionsFetcher?: (req: RequestType, config?: AxiosRequestConfig<any>) => Promise<Response<any[]>>; // 支持传递参数的函数
  fetchParams?: RequestType; // 传递给 optionsFetcher 的请求参数
  config?: AxiosRequestConfig<any>; // 传递给 optionsFetcher 的 Axios 配置
  labelProp?: string; // 动态支持选项的标签字段
  valueProp?: string; // 动态支持选项的值字段
}

export const CheckboxList = <RequestType,>({
  label,
  value = [],
  onChange,
  checkboxOptions = [],
  optionsFetcher,
  fetchParams,
  config,
  labelProp = "text",
  valueProp = "value",
}: CheckboxListProps<RequestType>) => {
  // 如果 value 是字符串，则转换成数组
  const normalizedValue = isArray(value) ? value : [value];

  const [open, setOpen] = useState(false);
  const [checkedOptions, setCheckedOptions] = useState<string[]>(normalizedValue);
  const [options, setOptions] = useState<any[]>([]); // 用于存储 checkboxOptions
  const [isFetched, setIsFetched] = useState(false); // 用于跟踪数据是否已请求

  const showDrawer = () => {
    setOpen(true);
    if (!isFetched) {
      fetchOptions();
    }
  };

  const onClose = () => {
    setOpen(false);
    setCheckedOptions(normalizedValue); // 关闭时恢复选择状态
  };

  const handleSubmit = () => {
    onChange?.(checkedOptions);
    setOpen(false);
  };

  const onCheckAllChange: CheckboxProps["onChange"] = (e) => {
    setCheckedOptions(e.target.checked ? map(options, valueProp) : []);
  };

  // 获取复选框选项
  const fetchOptions = async () => {
    if (optionsFetcher) {
      const response = await optionsFetcher(fetchParams, config); // 传递参数和配置
      setOptions(response.data); // 使用响应的数据
      setIsFetched(true); // 标记为已请求
    } else {
      setOptions(checkboxOptions); // 如果没有提供函数，则使用传入的 checkboxOptions
    }
  };

  return (
    <>
      <Flex
        gap={10}
        wrap="nowrap"
        justify="space-between"
        align="center"
        style={{
          height: "32px",
          padding: "6px 16px",
          backgroundColor: normalizedValue.length > 0 ? "#E3F5FF" : "#EBEBEB",
          borderRadius: "16px",
          fontSize: "14px",
          cursor: "pointer",
        }}
      >
        <Flex onClick={showDrawer} gap={7} wrap="nowrap" justify="space-between" align="center">
          <div>{label}</div>
          {normalizedValue.length > 0 && <Badge count={normalizedValue.length} color="#00BAFB" />}
        </Flex>
        {normalizedValue.length > 0 && (
          <Button
            style={{ padding: 0 }}
            size="small"
            type="link"
            icon={<CloseOutlined />}
            onClick={() => {
              onChange?.([]);
              setCheckedOptions([]);
            }}
          />
        )}
      </Flex>
      <Drawer
        title={`筛选: ${label}`}
        onClose={onClose}
        open={open}
        closeIcon={false}
        footer={
          <Flex justify="space-between" align="center">
            <Checkbox
              indeterminate={checkedOptions.length > 0 && checkedOptions.length < options.length}
              onChange={onCheckAllChange}
              checked={checkedOptions.length === options.length}
            >
              全选
            </Checkbox>
            <Space>
              <Button onClick={onClose}>取 消</Button>
              <Button type="primary" onClick={handleSubmit}>
                确 定
              </Button>
            </Space>
          </Flex>
        }
        destroyOnClose
      >
        <Checkbox.Group style={{ width: "100%" }} value={checkedOptions} onChange={setCheckedOptions}>
          {options?.map((item) => (
            <div
              key={item[valueProp]}
              style={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                marginBottom: "8px",
              }}
            >
              <Checkbox value={item[valueProp]}>{item[labelProp]}</Checkbox>
            </div>
          ))}
        </Checkbox.Group>
      </Drawer>
    </>
  );
};
