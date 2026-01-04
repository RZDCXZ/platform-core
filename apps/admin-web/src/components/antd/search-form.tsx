import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { Button, Card, Col, Form, Grid, Row, Space, Typography } from "antd";
import { Rule } from "antd/es/form";
import { FormInstance } from "antd/lib";
import { concat, map } from "lodash";
import React, { MutableRefObject, useEffect } from "react";

const { useBreakpoint } = Grid;

export interface SearchFormItem<T = any> {
  label: string;
  name: keyof T;
  element: React.ReactElement<any>;
  required?: boolean;
  rules?: Rule[];
  hidden?: boolean;
}

interface SearchFormProps<FormValues> {
  loading?: boolean;
  searchItems?: SearchFormItem[]; // 搜索栏items
  searchDefaultExpand?: boolean; // 默认搜索是否展开
  initialValues?: FormValues; // 表单默认值
  onSearch?: (values: FormValues) => void;
  formRef?: MutableRefObject<FormInstance<any>>;
}

const colLayout = {
  sm: 24,
  md: 12,
  xl: 8,
  xxl: 6,
};

const bodyStyle = {
  marginBottom: -24,
};

const style = {
  marginBottom: 24,
};

export function SearchForm<FormValues>({
  loading,
  searchItems = [],
  searchDefaultExpand = false,
  onSearch,
  initialValues,
  formRef,
}: SearchFormProps<FormValues>) {
  const [form] = Form.useForm();
  const [expand, setExpand] = React.useState(searchDefaultExpand);

  // 根据屏幕宽度计算每行显示的items数量
  let itemsPerRow = 1;
  const screens = useBreakpoint();
  if (screens.xxl) itemsPerRow = 4;
  else if (screens.xl) itemsPerRow = 3;
  else if (screens.md) itemsPerRow = 2;
  const realSearchItemLength = searchItems.filter((item) => !item.hidden).length;
  const showExpand = realSearchItemLength >= itemsPerRow;

  const itemSpan = 24 / itemsPerRow;
  const operatorOffset = showExpand
    ? !expand
      ? 0
      : (itemsPerRow - (realSearchItemLength % itemsPerRow) - 1) * itemSpan
    : realSearchItemLength < itemsPerRow
      ? 0
      : (itemsPerRow - 1) * itemSpan;

  const handleClearForm = () => {
    let clearValues: any = {};
    map(searchItems, "name").forEach((field) => {
      clearValues[field] = undefined;
    });
    form.setFieldsValue(clearValues);
    onSearch?.(clearValues);
  };

  if (formRef) {
    formRef.current = form;
  }

  useEffect(() => {
    let formValues: any = {};
    map(searchItems, "name").forEach((field) => {
      formValues[field] = undefined;
    });
    form.setFieldsValue({
      ...formValues,
      ...initialValues,
    });
  }, [initialValues, form, searchItems]);

  return (
    <Card
      styles={{
        body: bodyStyle,
      }}
      style={style}
    >
      <Form
        form={form}
        layout="horizontal"
        wrapperCol={{ span: 18 }}
        labelCol={{ span: 6 }}
        onFinish={onSearch}
        initialValues={initialValues as any}
      >
        <Row style={{ width: "100%" }} gutter={8}>
          {searchItems?.map((item, index) => {
            if (showExpand && !expand && index !== 0 && index >= itemsPerRow - 1) {
              return null;
            }
            const rules = concat([], item.rules || []);
            if (item.required) {
              rules.push({ required: true, message: `请输入${item.label}` });
            }

            return (
              <Col {...colLayout} key={item.name as string} style={item.hidden ? { display: "none" } : {}}>
                <Form.Item
                  label={<Typography.Text ellipsis={{ tooltip: item.label }}>{item.label}</Typography.Text>}
                  name={item.name as string}
                  rules={rules}
                  hidden={item.hidden}
                >
                  {item.element}
                </Form.Item>
              </Col>
            );
          })}
          <Col {...colLayout} offset={operatorOffset}>
            <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
              <Space>
                <Button type="primary" htmlType="submit" loading={loading}>
                  查 询
                </Button>
                <Button loading={loading} onClick={handleClearForm}>
                  重 置
                </Button>
                {showExpand && !expand && (
                  <Button
                    type="link"
                    onClick={() => {
                      setExpand(true);
                    }}
                  >
                    展开 <DownOutlined style={{ transform: "translateY(-3px)" }} />
                  </Button>
                )}

                {showExpand && expand && (
                  <Button
                    type="link"
                    onClick={() => {
                      setExpand(false);
                    }}
                  >
                    收起 <UpOutlined style={{ transform: "translateY(-3px)" }} />
                  </Button>
                )}
              </Space>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}
