import { DeviceSeller } from "@haivivi/pms-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toLicenseTypeText } from "src/features/device-seller";

export const getDeviceSellerColumns: AdColumnsType<DeviceSeller> = [
  {
    title: "销售渠道 ID",
    dataIndex: "id",
    rules: [{ required: true, type: "string", message: "销售渠道ID不能为空" }],
    render: (id) => <Link to={`info/${id}`}>{id.slice(-6)}</Link>,
    width: 160,
  },
  {
    title: "销售渠道名称",
    dataIndex: "sellerName",
    ellipsis: true,
  },
  {
    title: "销售渠道编号",
    dataIndex: "sellerNo",
    ellipsis: true,
  },
  {
    title: "许可证类型",
    dataIndex: "licenseType",
    ellipsis: true,
    render: (licenseType: string[]) => toLicenseTypeText(licenseType),
  },
];
