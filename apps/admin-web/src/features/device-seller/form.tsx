/**
 * Api Error
 */

import { Select, SelectProps } from 'antd';

import { useDeviceSellerList } from './crud';

export const deviceSellerApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    sellerNo: '销售渠道编号已存在',
  },
};

/**
 * 设备销售渠道选择
 * @param props DeviceSellerSelectProps
 * @returns
 */
export function DeviceSellerSelect(props: SelectProps) {
  const [{ result: sellers = [] }] = useDeviceSellerList({ _limit: 1000 });
  return (
    <Select placeholder="设备销售渠道" showSearch optionFilterProp="children" {...props}>
      {sellers.map((seller) => (
        <Select.Option key={seller.id} value={seller.id} item={seller}>
          {seller.sellerName}
        </Select.Option>
      ))}
    </Select>
  );
}
