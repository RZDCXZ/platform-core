/**
 * Api Error
 */

import { Select, SelectProps } from "antd";

import { useDeviceMfrList } from "./crud";

export const deviceMfrApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    mfrNo: "制造商编号已存在",
  },
};

/**
 * 设备制造商选择
 * @param props DeviceMfrSelectProps
 * @returns
 */
export function DeviceMfrSelect(props: SelectProps) {
  const [{ result: mfrs = [] }] = useDeviceMfrList({ _limit: 1000 });
  return (
    <Select placeholder="设备制造商" showSearch optionFilterProp="children" {...props}>
      {mfrs.map((mfr) => (
        <Select.Option key={mfr.id} value={mfr.id} item={mfr}>
          {mfr.mfrName}
        </Select.Option>
      ))}
    </Select>
  );
}
