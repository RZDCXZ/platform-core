import { Select, SelectProps } from "antd";

import { subscriptionStatusUiList } from ".";

export function SubscriptionStatusSelect(props: SelectProps) {
  return (
    <Select {...props}>
      {subscriptionStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
