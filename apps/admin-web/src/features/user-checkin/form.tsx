import type { SelectProps } from "antd";
import { Select } from "antd";

import { userCheckInRecordTypeList } from "./crud";

/**
 * 打卡类型选择
 * @param props SelectProps
 * @returns
 */
export function UserCheckInRecordTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="类型" {...props}>
      {userCheckInRecordTypeList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
