import { Form, Select } from "antd";

import { accessPolicyResourceTypeUiList, accessPolicyScopeLevelUiList } from "./crud";

export const ScopeLevelSelector = (required: boolean) => (
  <Form.Item name="scopeLevel" rules={required ? [{ required: true, message: "请选择范围层级" }] : []} noStyle>
    <Select placeholder="请选择" style={{ width: 100 }} allowClear>
      {accessPolicyScopeLevelUiList.map((scope) => (
        <Select.Option key={scope.value} value={scope.value} item={scope}>
          {scope.text}
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
);

export const ResourceTypeSelector = (required: boolean) => (
  <Form.Item name="resourceType" rules={required ? [{ required: true, message: "请选择资源类型" }] : []} noStyle>
    <Select placeholder="请选择" style={{ width: 100 }} allowClear>
      {accessPolicyResourceTypeUiList.map((resource) => (
        <Select.Option key={resource.value} value={resource.value} item={resource}>
          {resource.text}
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
);
