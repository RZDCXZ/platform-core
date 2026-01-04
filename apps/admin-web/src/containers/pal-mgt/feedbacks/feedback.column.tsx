import { Feedback, ListFeedbackRequest } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toFeedbackTypeText } from "src/features/feedback";
import { ymdhms } from "src/lib/lang/time";

export const getFeedbackColumns = ({
  search,
}: {
  search: {
    createAt?: any;
    type?: string;
  } & ListFeedbackRequest;
}): AdColumnsType<Feedback> => [
  {
    title: "反馈 ID",
    dataIndex: "id",
    width: 100,
    render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
  },
  {
    title: "类型",
    width: 150,
    dataIndex: "type",
    compute: toFeedbackTypeText,
  },
  {
    title: "用户 ID",
    width: 100,
    dataIndex: "uid",
    render: (userId) => <Link to={`/pal/users/${userId}/info`}>{userId}</Link>,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    width: 200,
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort ? (search._sort === "createAt" ? "ascend" : "descend") : null,
  },
];
