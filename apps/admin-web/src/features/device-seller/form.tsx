/**
 * Api Error
 */

import { Select, SelectProps } from "antd";

import { useDeviceSellerList } from "./crud";

/**
 * 许可证类型常量
 */
export const LICENSE_TYPE_OPTIONS = [{ label: "MIIT", value: "MIIT" }];

/**
 * 将许可证类型转换为显示文本
 * @param licenseType 许可证类型
 * @returns 格式化后的显示文本
 */
export function toLicenseTypeText(licenseType: string | string[] | undefined): string {
  if (!licenseType) return "--";

  if (Array.isArray(licenseType)) {
    return licenseType.length
      ? licenseType
          .map((type) => LICENSE_TYPE_OPTIONS.find((option) => option.value === type)?.label || type)
          .join(", ")
      : "--";
  }

  return LICENSE_TYPE_OPTIONS.find((option) => option.value === licenseType)?.label || licenseType;
}

/**
 * 许可证类型选择组件
 * @param props SelectProps
 * @returns
 */
export function LicenseTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="请选择许可证类型" allowClear {...props}>
      {LICENSE_TYPE_OPTIONS.map((option) => (
        <Select.Option key={option.value} value={option.value}>
          {option.label}
        </Select.Option>
      ))}
    </Select>
  );
}

export const deviceSellerApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    sellerNo: "销售渠道编号已存在",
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
