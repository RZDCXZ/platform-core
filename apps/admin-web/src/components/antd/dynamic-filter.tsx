import { FilterOutlined, MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Form, Input, Popover, Select, Space } from "antd";
import { Rule } from "antd/es/form";
import { isArray } from "lodash";
import React, { FC, useEffect, useState } from "react";

type Operator = "eq" | "gt" | "lt" | "in" | "nin" | "exists";

const toOperatorLabel = (op: Operator) => {
  switch (op) {
    case "eq":
      return "等于";
    case "gt":
      return "大于";
    case "lt":
      return "小于";
    case "in":
      return "包含";
    case "nin":
      return "不包含";
    case "exists":
      return "是否存在";
    default:
      return op;
  }
};

const toSearchParam = (field: string, operator: Operator, value: any): { key: string; value: any } => {
  if (operator === "eq") {
    return { key: field, value };
  }
  if (operator === "in") {
    return { key: field, value: isArray(value) ? value : [value] };
  }
  if (operator === "nin") {
    return { key: `${field}_${operator}`, value: isArray(value) ? value : [value] };
  }
  return { key: `${field}_${operator}`, value };
};

export interface FilterItem {
  label: string;
  name: string;
  operators: Operator[];
  element: React.ReactElement<any>;
  rules?: Rule[];
}

interface DynamicFilterProps {
  items: FilterItem[];
  onSearch?: (values: any) => void;
  value?: Record<string, any>;
}
export const DynamicFilter: FC<DynamicFilterProps> = ({ items, onSearch, value }) => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const valueToSearchItems = (value: Record<string, any>): any[] => {
    const searchItems = [];
    for (const key in value) {
      let field = key;
      let operator: Operator = "eq"; // default operator
      if (key.includes("_")) {
        const parts = key.split("_");
        field = parts[0];
        operator = parts[1] as Operator;
      }
      const item = {
        field,
        operator,
        value: value[key],
      };
      if (items.some((item) => item.name === field)) {
        searchItems.push(item);
      }
    }
    return searchItems;
  };

  const resetValue = () => {
    if (value) {
      const searchItems = valueToSearchItems(value);
      form.setFieldsValue({ searchItems });
    } else {
      form.resetFields();
    }
  };

  useEffect(() => {
    resetValue();
  }, [value]);

  const onFinish = (values: any) => {
    setOpen(false);
    const searchParams = (values.searchItems ?? []).map((item: any) => {
      const { field, operator, value } = item;
      return toSearchParam(field, operator, value);
    });
    const search = searchParams.reduce((acc, cur) => {
      acc[cur.key] = cur.value;
      return acc;
    }, {});
    onSearch?.(search);
  };

  return (
    <Popover
      overlayStyle={{ minWidth: "500px" }}
      content={
        <Form
          name="dynamic_form_nest_item"
          onFinish={onFinish}
          style={{ maxWidth: 600 }}
          autoComplete="off"
          form={form}
        >
          <Form.List name="searchItems">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: "flex" }} align="baseline">
                    <Form.Item shouldUpdate>
                      {() => {
                        const searchItems = form.getFieldValue("searchItems") || [];
                        const selectedFields = searchItems
                          .filter((_: any, idx: number) => idx !== name)
                          .map((item: any) => item?.field)
                          .filter(Boolean);
                        const availableItems = items.filter((item) => !selectedFields.includes(item.name));
                        return (
                          <Form.Item
                            {...restField}
                            name={[name, "field"]}
                            rules={[{ required: true, message: "请选择筛选字段" }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Select
                              placeholder="筛选字段"
                              style={{ width: 120 }}
                              options={availableItems.map((item) => ({
                                value: item.name,
                                label: item.label,
                              }))}
                            />
                          </Form.Item>
                        );
                      }}
                    </Form.Item>
                    <Form.Item
                      shouldUpdate={(prevValues, curValues) =>
                        prevValues.searchItems?.[name]?.field !== curValues.searchItems?.[name]?.field
                      }
                    >
                      {() => (
                        <Form.Item
                          {...restField}
                          name={[name, "operator"]}
                          rules={[{ required: true, message: "请选择筛选条件" }]}
                          style={{ marginBottom: 0 }}
                        >
                          <Select
                            placeholder="筛选条件"
                            style={{ width: 120 }}
                            options={items
                              .find((itm) => itm.name === form.getFieldValue(["searchItems", name, "field"]))
                              ?.operators.map((operator) => ({ value: operator, label: toOperatorLabel(operator) }))}
                          />
                        </Form.Item>
                      )}
                    </Form.Item>
                    <Form.Item
                      shouldUpdate={(prevValues, curValues) =>
                        prevValues.searchItems?.[name]?.field !== curValues.searchItems?.[name]?.field
                      }
                      style={{ marginBottom: 0 }}
                    >
                      {() => (
                        <Form.Item
                          {...restField}
                          name={[name, "value"]}
                          rules={[{ required: true, message: "请输入筛选值" }]}
                          style={{ marginBottom: 0, width: 200 }}
                        >
                          {items.find((itm) => itm.name === form.getFieldValue(["searchItems", name, "field"]))
                            ?.element || <Input placeholder="请输入" />}
                        </Form.Item>
                      )}
                    </Form.Item>
                    <MinusCircleOutlined onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item shouldUpdate>
                  {() => {
                    const searchItems = form.getFieldValue("searchItems") || [];
                    const selectedFields = searchItems.map((si: any) => si?.field).filter(Boolean);
                    const remainingFields = items.filter((item) => !selectedFields.includes(item.name));
                    return remainingFields.length > 0 ? (
                      <Form.Item>
                        <Button type="link" style={{ textAlign: "left" }} onClick={() => add()} icon={<PlusOutlined />}>
                          添加条件
                        </Button>
                      </Form.Item>
                    ) : null;
                  }}
                </Form.Item>
              </>
            )}
          </Form.List>
          <Flex justify="end" gap={5}>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                确定
              </Button>
            </Form.Item>
            <Form.Item>
              <Button
                onClick={() => {
                  setOpen(false);
                  resetValue();
                }}
              >
                取消
              </Button>
            </Form.Item>
          </Flex>
        </Form>
      }
      open={open}
      onOpenChange={(visible) => {
        setOpen(visible);
        resetValue();
      }}
      title="设置筛选条件"
      placement="bottomLeft"
      trigger="click"
    >
      <FilterOutlined style={{ color: "#00BAFB" }} />
    </Popover>
  );
};
