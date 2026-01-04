import { Leads, ListLeadsRequest } from "@haivivi/pms-sdk-ts";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ymdhms } from "src/lib/lang/time";

export const getLeadsColumns = ({
  search,
}: {
  search: {
    activeAt?: any;
  } & ListLeadsRequest;
}): AdColumnsType<Leads> => [
  {
    title: "订阅邮箱",
    dataIndex: "email",
  },
  {
    title: "订阅时间",
    dataIndex: "createAt",
    sorter: true,
    defaultSortOrder: search?._sort ? (search._sort === "createAt" ? "ascend" : "descend") : null,
    compute: ymdhms,
  },
];
